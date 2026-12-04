// Ishga tushirgich: serverni yashirin ishga tushiradi, brauzerni ochadi, oynani yopganda serverni to'xtatadi.
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.NetworkInformation;
using System.Runtime.InteropServices;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

static class Launcher
{
    const string Title = "Toshkent: Zulmatdagi Qalqon";
    static readonly string Root = AppDomain.CurrentDomain.BaseDirectory.TrimEnd('\\');
    static readonly string App = Path.Combine(Root, "app");
    static readonly string Node = Path.Combine(Root, "node", "node.exe");
    static Process server;
    static int port = 2567;
    static Label status;
    static TextBox addresses;
    static Button open;

    [STAThread]
    static int Main(string[] args)
    {
        bool quiet = false;
        foreach (string a in args)
        {
            if (a == "/uninstall") return Uninstall();
            if (a == "/quiet") quiet = true; // sinov: brauzer ochilmaydi
            if (a.StartsWith("/port=")) port = int.Parse(a.Substring(6));
        }
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);

        bool first;
        using (Mutex one = new Mutex(true, "ZulmatdagiQalqon-" + port, out first))
        {
            if (!first)
            {
                int running = ReadPort();
                if (!quiet) Open("http://localhost:" + (running > 0 ? running : port));
                return 0;
            }
            Form f = BuildForm();
            f.Shown += delegate { new Thread(delegate() { Start(f, quiet); }) { IsBackground = true }.Start(); };
            f.FormClosing += delegate(object s, FormClosingEventArgs e)
            {
                if (e.CloseReason == CloseReason.UserClosing && server != null && !server.HasExited &&
                    MessageBox.Show(f, "Server to‘xtaydi va barcha ishtirokchilar uziladi. Davom etasizmi?", Title, MessageBoxButtons.YesNo, MessageBoxIcon.Question) == DialogResult.No)
                    e.Cancel = true;
            };
            Application.Run(f);
            Stop();
        }
        return 0;
    }

    static Form BuildForm()
    {
        Form f = new Form();
        f.Text = Title;
        f.ClientSize = new Size(470, 300);
        f.FormBorderStyle = FormBorderStyle.FixedSingle;
        f.MaximizeBox = false;
        f.StartPosition = FormStartPosition.CenterScreen;
        f.BackColor = Color.FromArgb(11, 18, 36);
        f.ForeColor = Color.White;
        f.Font = new Font("Segoe UI", 10f);
        f.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        f.Controls.Add(MakeLabel(Title, 20, 16, 430, 34, new Font("Segoe UI", 15f, FontStyle.Bold)));
        status = MakeLabel("Server ishga tushmoqda…", 20, 54, 430, 26, f.Font);
        f.Controls.Add(status);
        f.Controls.Add(MakeLabel("Boshqa qurilmalar uchun manzil (shu tarmoqda):", 20, 92, 430, 22, f.Font));
        addresses = new TextBox();
        addresses.Multiline = true;
        addresses.ReadOnly = true;
        addresses.BorderStyle = BorderStyle.FixedSingle;
        addresses.ScrollBars = ScrollBars.Vertical;
        addresses.SetBounds(20, 118, 430, 100);
        addresses.BackColor = Color.FromArgb(22, 32, 58);
        addresses.ForeColor = Color.FromArgb(140, 220, 255);
        addresses.Font = new Font("Consolas", 11f);
        f.Controls.Add(addresses);
        open = MakeButton("Dasturni ochish", 20, 238, 210, Color.FromArgb(10, 132, 255));
        open.Enabled = false;
        open.Click += delegate { Open("http://localhost:" + port); };
        f.Controls.Add(open);
        Button stop = MakeButton("To‘xtatish va yopish", 240, 238, 210, Color.FromArgb(150, 40, 46));
        stop.Click += delegate { f.Close(); };
        f.Controls.Add(stop);
        return f;
    }

    static Label MakeLabel(string t, int x, int y, int w, int h, Font font)
    {
        Label l = new Label();
        l.Text = t;
        l.Font = font;
        l.SetBounds(x, y, w, h);
        return l;
    }

    static Button MakeButton(string t, int x, int y, int w, Color c)
    {
        Button b = new Button();
        b.Text = t;
        b.SetBounds(x, y, w, 42);
        b.FlatStyle = FlatStyle.Flat;
        b.FlatAppearance.BorderSize = 0;
        b.BackColor = c;
        b.ForeColor = Color.White;
        return b;
    }

    static void Start(Form f, bool quiet)
    {
        try
        {
            while (Busy(port) || Busy(port + 1)) port += 10; // port band bo'lsa keyingisi
            RunNode("tools\\build_slots.cjs").WaitForExit(20000); // o'qituvchi qo'shgan video va rasmlar
            server = RunNode("dist\\main.js");
            for (int i = 0; i < 120; i++)
            {
                if (server.HasExited) break;
                string health = Get("http://127.0.0.1:" + port + "/api/health");
                if (health != null && health.Contains("PURE_IIBB"))
                {
                    File.WriteAllText(PortFile(), port.ToString());
                    string list = string.Join("\r\n", Regex.Split(Regex.Replace(Get("http://127.0.0.1:" + port + "/api/lan") ?? "", "[\\[\\]{}\"]|addresses:", ""), ","));
                    Ui(f, delegate
                    {
                        status.Text = "Server ishlayapti. Bu oynani mashg‘ulot tugaguncha yopmang.";
                        status.ForeColor = Color.FromArgb(80, 220, 120);
                        addresses.Text = list == "" ? "Tarmoq topilmadi: Wi-Fi yoki kabelga ulaning." : list;
                        open.Enabled = true;
                    });
                    if (!quiet) Open("http://localhost:" + port);
                    return;
                }
                Thread.Sleep(500);
            }
            Fail(f, "Server ishga tushmadi. Batafsil: " + LogFile());
        }
        catch (Exception e) { Fail(f, "Xato: " + e.Message); }
    }

    static void Fail(Form f, string text)
    {
        Ui(f, delegate { status.Text = "Server ishga tushmadi."; status.ForeColor = Color.Salmon; addresses.Text = text; });
    }

    static void Ui(Form f, MethodInvoker m) { if (!f.IsDisposed) f.Invoke(m); }
    static string LogFile() { return Path.Combine(Root, "server.log"); }
    static string PortFile() { return Path.Combine(Root, "port.txt"); }
    static int ReadPort() { int p; try { return int.TryParse(File.ReadAllText(PortFile()), out p) ? p : 0; } catch { return 0; } }

    static Process RunNode(string script)
    {
        ProcessStartInfo i = new ProcessStartInfo(Node, "\"" + Path.Combine(App, script) + "\"");
        i.WorkingDirectory = App;
        i.UseShellExecute = false;
        i.CreateNoWindow = true;
        i.RedirectStandardOutput = true;
        i.RedirectStandardError = true;
        i.StandardOutputEncoding = System.Text.Encoding.UTF8;
        i.StandardErrorEncoding = System.Text.Encoding.UTF8;
        i.EnvironmentVariables["PORT"] = port.ToString();
        i.EnvironmentVariables["HTTPS_PORT"] = (port + 1).ToString();
        i.EnvironmentVariables["NODE_ENV"] = "production";
        Process p = new Process();
        p.StartInfo = i;
        object gate = new object();
        try { if (script.StartsWith("tools")) File.WriteAllText(LogFile(), ""); } catch { }
        DataReceivedEventHandler log = delegate(object s, DataReceivedEventArgs e)
        {
            if (e.Data == null) return;
            lock (gate) { try { File.AppendAllText(LogFile(), e.Data + "\r\n"); } catch { } }
        };
        p.OutputDataReceived += log;
        p.ErrorDataReceived += log;
        p.Start();
        Job.Attach(p);
        p.BeginOutputReadLine();
        p.BeginErrorReadLine();
        return p;
    }

    static void Stop()
    {
        try { if (server != null && !server.HasExited) { server.Kill(); server.WaitForExit(3000); } } catch { }
        try { File.Delete(PortFile()); } catch { }
    }

    static bool Busy(int p)
    {
        foreach (IPEndPoint e in IPGlobalProperties.GetIPGlobalProperties().GetActiveTcpListeners())
            if (e.Port == p) return true;
        return false;
    }

    static string Get(string url)
    {
        try
        {
            HttpWebRequest r = (HttpWebRequest)WebRequest.Create(url);
            r.Proxy = null;
            r.Timeout = 1500;
            using (WebResponse a = r.GetResponse())
            using (StreamReader s = new StreamReader(a.GetResponseStream())) return s.ReadToEnd();
        }
        catch { return null; }
    }

    static void Open(string url) { try { Process.Start(url); } catch { } }

    static int Uninstall()
    {
        // Faqat o'rnatuvchi yaratgan papka o'chiriladi
        if (!File.Exists(Path.Combine(Root, "ornatilgan.txt"))) return 1;
        if (MessageBox.Show("Dastur va saqlangan mashg‘ulot hisobotlari o‘chiriladi. Davom etasizmi?", Title, MessageBoxButtons.YesNo, MessageBoxIcon.Warning) != DialogResult.Yes) return 0;
        foreach (Process p in Process.GetProcesses())
            try { if (p.Id != Process.GetCurrentProcess().Id && p.MainModule.FileName.StartsWith(Root + "\\", StringComparison.OrdinalIgnoreCase)) { p.Kill(); p.WaitForExit(3000); } } catch { }
        foreach (Environment.SpecialFolder d in new[] { Environment.SpecialFolder.DesktopDirectory, Environment.SpecialFolder.Programs })
            try { File.Delete(Path.Combine(Environment.GetFolderPath(d), "Zulmatdagi Qalqon.lnk")); } catch { }
        Registry.CurrentUser.DeleteSubKeyTree("Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\ZulmatdagiQalqon", false);
        try
        {
            ProcessStartInfo fw = new ProcessStartInfo("netsh", "advfirewall firewall delete rule name=\"Zulmatdagi Qalqon\"");
            fw.Verb = "runas";
            fw.WindowStyle = ProcessWindowStyle.Hidden;
            Process.Start(fw).WaitForExit();
        }
        catch { }
        ProcessStartInfo rm = new ProcessStartInfo("cmd.exe", "/c ping -n 3 127.0.0.1 >nul & rmdir /s /q \"" + Root + "\"");
        rm.CreateNoWindow = true;
        rm.UseShellExecute = false;
        rm.WorkingDirectory = Path.GetTempPath();
        Process.Start(rm);
        return 0;
    }
}

// Oyna kutilmaganda yopilsa ham server orqa fonda qolib ketmaydi
static class Job
{
    [StructLayout(LayoutKind.Sequential)]
    struct Basic { public long A, B; public uint Flags; public UIntPtr C, D; public uint E; public UIntPtr F; public uint G, H; }
    [StructLayout(LayoutKind.Sequential)]
    struct Extended { public Basic Info; public ulong I1, I2, I3, I4, I5, I6; public UIntPtr M1, M2, M3, M4; }
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern IntPtr CreateJobObject(IntPtr a, string n);
    [DllImport("kernel32.dll")] static extern bool SetInformationJobObject(IntPtr j, int c, ref Extended e, int size);
    [DllImport("kernel32.dll")] static extern bool AssignProcessToJobObject(IntPtr j, IntPtr p);
    static IntPtr handle = IntPtr.Zero;

    public static void Attach(Process p)
    {
        if (handle == IntPtr.Zero)
        {
            handle = CreateJobObject(IntPtr.Zero, null);
            Extended e = new Extended();
            e.Info.Flags = 0x2000; // KILL_ON_JOB_CLOSE
            SetInformationJobObject(handle, 9, ref e, Marshal.SizeOf(typeof(Extended)));
        }
        AssignProcessToJobObject(handle, p.Handle);
    }
}
