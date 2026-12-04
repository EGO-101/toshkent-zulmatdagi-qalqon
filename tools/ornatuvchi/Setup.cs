// O'rnatuvchi: ichidagi arxivni %LOCALAPPDATA%\ZulmatdagiQalqon ga ochadi, yorliq va tarmoq ruxsatini yaratadi, dasturni ishga tushiradi.
// Parametrlar (sinov uchun): /dir=PAPKA /norun (ishga tushirmaydi) /nosystem (yorliq, reyestr va tarmoq ruxsatiga tegmaydi)
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

static class Setup
{
    const string Title = "Toshkent: Zulmatdagi Qalqon";
    static string dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "ZulmatdagiQalqon");
    static bool run = true, system = true;
    static int exitCode = 0;

    [STAThread]
    static int Main(string[] args)
    {
        foreach (string a in args)
        {
            if (a.StartsWith("/dir=")) dir = Path.GetFullPath(a.Substring(5));
            if (a == "/norun") run = false;
            if (a == "/nosystem") system = false;
        }
        Application.EnableVisualStyles();
        Form f = new Form();
        f.Text = Title;
        f.ClientSize = new Size(460, 150);
        f.FormBorderStyle = FormBorderStyle.FixedDialog;
        f.MaximizeBox = false;
        f.ControlBox = false;
        f.StartPosition = FormStartPosition.CenterScreen;
        f.BackColor = Color.FromArgb(11, 18, 36);
        f.ForeColor = Color.White;
        f.Font = new Font("Segoe UI", 10f);
        Label head = new Label();
        head.Text = Title;
        head.Font = new Font("Segoe UI", 15f, FontStyle.Bold);
        head.SetBounds(20, 16, 420, 34);
        Label text = new Label();
        text.Text = "O‘rnatilmoqda…";
        text.SetBounds(20, 56, 420, 26);
        ProgressBar bar = new ProgressBar();
        bar.SetBounds(20, 92, 420, 22);
        f.Controls.AddRange(new Control[] { head, text, bar });
        f.Shown += delegate
        {
            Thread worker = new Thread(delegate()
            {
                try { Install(f, text, bar); }
                catch (Exception e)
                {
                    exitCode = 1;
                    f.Invoke((MethodInvoker)delegate { MessageBox.Show(f, "O‘rnatib bo‘lmadi:\r\n" + e.Message, Title, MessageBoxButtons.OK, MessageBoxIcon.Error); });
                }
                f.Invoke((MethodInvoker)delegate { f.Close(); });
            });
            worker.SetApartmentState(ApartmentState.STA); // yorliq yaratish uchun
            worker.IsBackground = true;
            worker.Start();
        };
        Application.Run(f);
        return exitCode;
    }

    static void Install(Form f, Label text, ProgressBar bar)
    {
        string marker = Path.Combine(dir, "ornatilgan.txt");
        if (Directory.Exists(dir) && !File.Exists(marker) && Directory.GetFileSystemEntries(dir).Length > 0)
            throw new Exception("Papka band, ichida boshqa fayllar bor: " + dir);
        StopRunning();
        Directory.CreateDirectory(dir);
        File.WriteAllText(marker, "Bu papkani o‘rnatuvchi yaratgan.");
        // Yangilashda: eski kod o'chadi; hisobotlar, sertifikat va o'qituvchi qo'shgan media qoladi
        foreach (string old in new[] { "app\\dist", "app\\node_modules" })
        {
            string p = Path.Combine(dir, old);
            if (Directory.Exists(p)) Directory.Delete(p, true);
        }
        string balance = Path.Combine(dir, "app\\data\\balance.json");
        if (File.Exists(balance)) File.Copy(balance, Path.Combine(dir, "app\\data\\balance_eski.json"), true);

        using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream("payload.zip"))
        using (ZipArchive zip = new ZipArchive(s, ZipArchiveMode.Read))
        {
            int total = zip.Entries.Count, n = 0, shown = -1;
            string root = Path.GetFullPath(dir) + "\\";
            foreach (ZipArchiveEntry e in zip.Entries)
            {
                n++;
                string target = Path.GetFullPath(Path.Combine(dir, e.FullName.Replace('/', '\\')));
                if (!target.StartsWith(root, StringComparison.OrdinalIgnoreCase)) throw new Exception("Arxiv buzilgan.");
                if (e.FullName.EndsWith("/") || e.FullName.EndsWith("\\")) { Directory.CreateDirectory(target); continue; }
                Directory.CreateDirectory(Path.GetDirectoryName(target));
                using (Stream a = e.Open())
                using (FileStream b = File.Create(target)) a.CopyTo(b);
                int pct = n * 100 / total;
                if (pct == shown) continue;
                shown = pct;
                f.Invoke((MethodInvoker)delegate { bar.Value = pct; text.Text = "O‘rnatilmoqda… " + pct + "%"; });
            }
        }
        string exe = Path.Combine(dir, "ZulmatdagiQalqon.exe");
        if (system)
        {
            f.Invoke((MethodInvoker)delegate { text.Text = "Tarmoq ruxsati so‘ralmoqda: «Ha» ni bosing…"; });
            Shortcut(Environment.SpecialFolder.DesktopDirectory, exe);
            Shortcut(Environment.SpecialFolder.Programs, exe);
            Register(exe);
            Firewall();
        }
        if (run) Process.Start(exe);
    }

    static void StopRunning()
    {
        string root = dir.TrimEnd('\\') + "\\";
        foreach (string name in new[] { "ZulmatdagiQalqon", "node" })
            foreach (Process p in Process.GetProcessesByName(name))
                try { if (p.MainModule.FileName.StartsWith(root, StringComparison.OrdinalIgnoreCase)) { p.Kill(); p.WaitForExit(5000); } } catch { }
    }

    static void Shortcut(Environment.SpecialFolder where, string exe)
    {
        try
        {
            Type t = Type.GetTypeFromProgID("WScript.Shell");
            object shell = Activator.CreateInstance(t);
            object link = t.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, shell, new object[] { Path.Combine(Environment.GetFolderPath(where), "Zulmatdagi Qalqon.lnk") });
            Type lt = link.GetType();
            lt.InvokeMember("TargetPath", BindingFlags.SetProperty, null, link, new object[] { exe });
            lt.InvokeMember("WorkingDirectory", BindingFlags.SetProperty, null, link, new object[] { dir });
            lt.InvokeMember("Description", BindingFlags.SetProperty, null, link, new object[] { Title });
            lt.InvokeMember("Save", BindingFlags.InvokeMethod, null, link, null);
        }
        catch { }
    }

    static void Register(string exe)
    {
        using (RegistryKey k = Registry.CurrentUser.CreateSubKey("Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\ZulmatdagiQalqon"))
        {
            k.SetValue("DisplayName", Title);
            k.SetValue("DisplayIcon", exe);
            k.SetValue("DisplayVersion", "3.0.0");
            k.SetValue("InstallLocation", dir);
            k.SetValue("UninstallString", "\"" + exe + "\" /uninstall");
            k.SetValue("NoModify", 1);
            k.SetValue("NoRepair", 1);
        }
    }

    // Faqat shu dasturning o'z node.exe fayliga va faqat mahalliy tarmoqdan ruxsat. Rad etilsa, dastur shu kompyuterda baribir ishlaydi.
    static void Firewall()
    {
        string node = Path.Combine(dir, "node\\node.exe");
        string cmd = "/c netsh advfirewall firewall delete rule name=\"Zulmatdagi Qalqon\" >nul & netsh advfirewall firewall add rule name=\"Zulmatdagi Qalqon\" dir=in action=allow protocol=TCP remoteip=localsubnet profile=any program=\"" + node + "\"";
        try
        {
            ProcessStartInfo i = new ProcessStartInfo("cmd.exe", cmd);
            i.Verb = "runas";
            i.WindowStyle = ProcessWindowStyle.Hidden;
            Process.Start(i).WaitForExit();
        }
        catch { }
    }
}
