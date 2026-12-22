using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.InteropServices;
using Microsoft.Win32.SafeHandles;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;

class Launcher {
 const int DefaultPort=41863;
 enum ServiceState { Unavailable, Matching, Different }
 static string ExpectedVersion { get { return Assembly.GetExecutingAssembly().GetName().Version.ToString(3); } }

 [STAThread] static int Main(string[] args) {
  string root=AppDomain.CurrentDomain.BaseDirectory;
  string node=Path.Combine(root,"runtime","node.exe"),server=Path.Combine(root,"app","server.cjs");
  if(args.Length==2&&args[0]=="--smoke-test")return Smoke(root,node,server,args[1]);
  // CI-only entry point: exercise the normal launcher guard without opening Edge.
  int checkPort;
  bool check=args.Length==2&&args[0]=="--check-launch"&&Int32.TryParse(args[1],out checkPort);
  int port=DefaultPort;
  if(check)port=Int32.Parse(args[1]);
  if(port<1||port>65535)return 2;
  string edge=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),"Microsoft","Edge","Application","msedge.exe");
  if(!File.Exists(edge))edge=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),"Microsoft","Edge","Application","msedge.exe");
  if(!File.Exists(node)||!File.Exists(server)||(!check&&!File.Exists(edge))){
   if(args.Length==0)MessageBox.Show("Keep the extracted application folder intact. This application requires Microsoft Edge, included with Windows 10/11.","Municipal_Accounting");
   return 2;
  }
  if(args.Length>0&&args[0]=="--verify")return 0;
  if(args.Length>0&&!check)return 2;
  try {
   string data=Path.Combine(root,"data");
   StartOrReuse(root,node,server,data,port,ExpectedVersion,check);
   if(check)return 0;
   string profile=Path.Combine(data,"browser-profile");
   var app=new ProcessStartInfo(edge,"--app=http://127.0.0.1:"+port+"/ --user-data-dir=\""+profile+"\" --no-first-run --disable-sync --disable-background-networking"){UseShellExecute=false};
   Process.Start(app);return 0;
  }catch(Exception e){
   if(!check)MessageBox.Show(e.Message,"Municipal_Accounting",MessageBoxButtons.OK,MessageBoxIcon.Error);
   else Console.Error.WriteLine(e.ToString());
   return 1;
  }
 }

 // Resolve Windows aliases (including short DOS names and junctions) exactly as
 // Node's fs.realpathSync.native does. For a not-yet-created data directory,
 // resolve the nearest existing parent and append the missing directory names.
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)]
 static extern SafeFileHandle CreateFile(string fileName,uint access,uint share,IntPtr security,uint creation,uint flags,IntPtr template);
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)]
 static extern uint GetFinalPathNameByHandle(SafeFileHandle handle,StringBuilder path,uint capacity,uint flags);
 static string CanonicalPath(string p){
  string full=Path.GetFullPath(p);
  if(full.Length>Path.GetPathRoot(full).Length)full=full.TrimEnd('\\','/');
  if(!Directory.Exists(full)){
   string trimmed=full.TrimEnd('\\','/');
   string parent=Path.GetDirectoryName(trimmed);
   if(String.IsNullOrEmpty(parent)||parent==full)throw new IOException("Cannot resolve the installation or data folder.");
   return Path.Combine(CanonicalPath(parent),Path.GetFileName(trimmed));
  }
  using(var handle=CreateFile(full,0,7,IntPtr.Zero,3,0x02000000,IntPtr.Zero)){
   if(handle.IsInvalid)throw new IOException("Cannot resolve the installation or data folder (Windows error "+Marshal.GetLastWin32Error()+").");
   var buffer=new StringBuilder(1024);
   uint count=GetFinalPathNameByHandle(handle,buffer,(uint)buffer.Capacity,0);
   if(count>=buffer.Capacity){buffer=new StringBuilder((int)count+1);count=GetFinalPathNameByHandle(handle,buffer,(uint)buffer.Capacity,0);}
   if(count==0||count>=buffer.Capacity)throw new IOException("Cannot resolve the Windows folder path.");
   string actual=buffer.ToString();
   if(actual.StartsWith(@"\\?\UNC\",StringComparison.OrdinalIgnoreCase))return @"\\"+actual.Substring(8);
   if(actual.StartsWith(@"\\?\",StringComparison.Ordinal))return actual.Substring(4);
   return actual;
  }
 }
 static string IdentityPath(string p){return CanonicalPath(p).TrimEnd('\\','/').ToLowerInvariant();}
 static string Identity(string root,string data){
  byte[] bytes=Encoding.UTF8.GetBytes(IdentityPath(root)+"\n"+IdentityPath(data));
  using(var hash=SHA256.Create())return BitConverter.ToString(hash.ComputeHash(bytes)).Replace("-","").ToLowerInvariant();
 }
 static Dictionary<string,object> Status(int port){
  try{
   var request=(HttpWebRequest)WebRequest.Create("http://127.0.0.1:"+port+"/api/status");
   request.Proxy=null;request.Timeout=700;request.ReadWriteTimeout=700;
   using(var response=request.GetResponse())using(var reader=new StreamReader(response.GetResponseStream())){
    try{return new JavaScriptSerializer().Deserialize<Dictionary<string,object>>(reader.ReadToEnd());}
    catch{return new Dictionary<string,object>();}
   }
  }catch(WebException){return null;}
 }
 static bool Field(Dictionary<string,object> status,string name,string expected){
  object value;return status.TryGetValue(name,out value)&&value is string&&(string)value==expected;
 }
 static bool Matches(Dictionary<string,object> status,string version,string identity){
  return status!=null&&Field(status,"application","NagarLedgerOffline")&&Field(status,"version",version)&&Field(status,"installationId",identity);
 }
 static ServiceState Probe(int port,string version,string identity){
  var status=Status(port);
  return status==null?ServiceState.Unavailable:Matches(status,version,identity)?ServiceState.Matching:ServiceState.Different;
 }
 static Exception Collision(int port){
  return new Exception("A different or older application is using port "+port+". No ledger was opened. Use a separate test PC, or follow PILOT.md to run Start-Pilot.cmd on port 41870 if it is free. Do not stop an active council service just to test.");
 }
 static Process StartServer(string root,string node,string server,string data,int port){
  var start=new ProcessStartInfo(node,"\""+server+"\""){WorkingDirectory=root,UseShellExecute=false,CreateNoWindow=true,WindowStyle=ProcessWindowStyle.Hidden};
  // Never inherit an alternate ledger location or port from the calling environment.
  start.EnvironmentVariables["NAGAR_PORT"]=port.ToString();
  start.EnvironmentVariables["NAGAR_DATA_DIR"]=data;
  return Process.Start(start);
 }
 static void StopChild(Process child){
  if(child!=null){try{if(!child.HasExited){child.Kill();child.WaitForExit(5000);}}catch{}child.Dispose();}
 }
 static void StartOrReuse(string root,string node,string server,string data,int port,string version,bool requireExisting){
  string identity=Identity(root,data);
  var initial=Status(port);
  var state=initial==null?ServiceState.Unavailable:Matches(initial,version,identity)?ServiceState.Matching:ServiceState.Different;
  if(requireExisting)Console.Error.WriteLine("Launcher expected version="+version+", identity="+identity+"; service="+(initial==null?"unavailable":new JavaScriptSerializer().Serialize(new[]{initial.ContainsKey("version")?initial["version"]:null,initial.ContainsKey("installationId")?initial["installationId"]:null}))); 
  if(state==ServiceState.Matching)return;
  if(state==ServiceState.Different)throw Collision(port);
  if(requireExisting)throw new Exception("No existing service is available to verify.");
  Process child=null;
  try{
   child=StartServer(root,node,server,data,port);
   for(int i=0;i<80;i++){
    state=Probe(port,version,identity);
    if(state==ServiceState.Matching){child.Dispose();child=null;return;}
    if(state==ServiceState.Different)throw Collision(port);
    if(child.HasExited)break;
    Thread.Sleep(150);
   }
   throw new Exception("The correct local database service could not start. No ledger was opened. Check that port "+port+" is available and the data folder is writable.");
  }finally{StopChild(child);}
 }
 static int Smoke(string root,string node,string server,string expectedVersion){
  if(!File.Exists(node)||!File.Exists(server))return 2;
  string data=Path.Combine(Path.GetTempPath(),"MunicipalAccountingSmoke-"+Guid.NewGuid().ToString("N"));
  Process child=null;
  try{
   var listener=new TcpListener(IPAddress.Loopback,0);listener.Start();
   int port=((IPEndPoint)listener.LocalEndpoint).Port;listener.Stop();
   child=StartServer(root,node,server,data,port);
   string identity=Identity(root,data);
   for(int i=0;i<100&&!child.HasExited;i++){
    var status=Status(port);
    object setup;
    if(Matches(status,expectedVersion,identity)&&status.TryGetValue("setupRequired",out setup)&&setup is bool&&(bool)setup)return 0;
    Thread.Sleep(150);
   }
   return 1;
  }catch{return 1;}
  finally{
   StopChild(child);
   try{if(Directory.Exists(data))Directory.Delete(data,true);}catch{}
  }
 }
}
