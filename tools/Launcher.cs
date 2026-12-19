using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Threading;
using System.Windows.Forms;
class Launcher {
 [STAThread] static int Main(string[] args) {
  string root=AppDomain.CurrentDomain.BaseDirectory;
  string node=Path.Combine(root,"runtime","node.exe"),server=Path.Combine(root,"app","server.cjs");
  string edge=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),"Microsoft","Edge","Application","msedge.exe");
  if(!File.Exists(edge))edge=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),"Microsoft","Edge","Application","msedge.exe");
  if(!File.Exists(node)||!File.Exists(server)||!File.Exists(edge)){if(args.Length==0)MessageBox.Show("Keep the extracted application folder intact. This application requires Microsoft Edge, included with Windows 10/11.","Municipal_Accounting");return 2;}
  if(args.Length>0&&args[0]=="--verify")return 0;
  try {
   bool ready=Ready();
   if(!ready){var start=new ProcessStartInfo(node,"\""+server+"\""){WorkingDirectory=root,UseShellExecute=false,CreateNoWindow=true,WindowStyle=ProcessWindowStyle.Hidden};Process.Start(start);for(int i=0;i<80&&!ready;i++){Thread.Sleep(150);ready=Ready();}}
   if(!ready)throw new Exception("The local database service could not start. Check that port 41863 is available and the data folder is writable.");
   string profile=Path.Combine(root,"data","browser-profile");
   var app=new ProcessStartInfo(edge,"--app=http://127.0.0.1:41863/ --user-data-dir=\""+profile+"\" --no-first-run --disable-sync --disable-background-networking"){UseShellExecute=false};Process.Start(app);return 0;
  }catch(Exception e){MessageBox.Show(e.Message,"Municipal_Accounting",MessageBoxButtons.OK,MessageBoxIcon.Error);return 1;}
 }
 static bool Ready(){try {var request=(HttpWebRequest)WebRequest.Create("http://127.0.0.1:41863/api/status");request.Proxy=null;request.Timeout=600;using(var response=request.GetResponse())using(var reader=new StreamReader(response.GetResponseStream()))return reader.ReadToEnd().Contains("NagarLedgerOffline");}catch{return false;}}
}
