using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Runtime.InteropServices;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;

namespace WattleWriteLauncher {
 static class Native {
  public const int WM_HOTKEY = 0x0312;
  public const uint MOD_ALT = 0x0001;
  public const uint MOD_CONTROL = 0x0002;
  public const uint MOD_NOREPEAT = 0x4000;
  public const uint VK_W = 0x57;
  public const byte VK_CONTROL = 0x11;
  public const byte VK_MENU = 0x12;
  public const byte VK_C = 0x43;
  public const byte VK_V = 0x56;
  public const uint KEYEVENTF_KEYUP = 0x0002;
  public const int CS_DROPSHADOW = 0x00020000;

  [DllImport("user32.dll")] public static extern bool RegisterHotKey(IntPtr hWnd, int id, uint fsModifiers, uint vk);
  [DllImport("user32.dll")] public static extern bool UnregisterHotKey(IntPtr hWnd, int id);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);

  public static void SendCtrlKey(byte vk) {
   keybd_event(VK_MENU, 0, KEYEVENTF_KEYUP, UIntPtr.Zero);
   keybd_event((byte)VK_W, 0, KEYEVENTF_KEYUP, UIntPtr.Zero);
   keybd_event(VK_CONTROL, 0, KEYEVENTF_KEYUP, UIntPtr.Zero);
   Thread.Sleep(45);
   keybd_event(VK_CONTROL, 0, 0, UIntPtr.Zero);
   keybd_event(vk, 0, 0, UIntPtr.Zero);
   keybd_event(vk, 0, KEYEVENTF_KEYUP, UIntPtr.Zero);
   keybd_event(VK_CONTROL, 0, KEYEVENTF_KEYUP, UIntPtr.Zero);
  }
 }

 sealed class Issue {
  public string Category;
  public string Raw;
  public string Replacement;
  public string Hint;
  public int Index;
 }

 static class AuChecker {
  static readonly Dictionary<string, string> Rules = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase) {
   {"teh","the"},{"recieve","receive"},{"recieved","received"},{"adress","address"},{"dont","don't"},
   {"doesnt","doesn't"},{"didnt","didn't"},{"isnt","isn't"},{"wont","won't"},{"im","I'm"},{"ive","I've"},
   {"youre","you're"},{"theyre","they're"},{"wierd","weird"},{"seperate","separate"},{"definately","definitely"},
   {"alot","a lot"},{"untill","until"},{"becuase","because"},{"tommorow","tomorrow"},{"occured","occurred"},
   {"thier","their"},{"freind","friend"},{"calender","calendar"},{"recomend","recommend"},{"sucess","success"},
   {"enviroment","environment"},{"grammer","grammar"},{"langauge","language"},{"intresting","interesting"},
   {"color","colour"},{"colors","colours"},{"colored","coloured"},{"coloring","colouring"},
   {"favorite","favourite"},{"favorites","favourites"},{"center","centre"},{"centers","centres"},
   {"organize","organise"},{"organizes","organises"},{"organized","organised"},{"organizing","organising"},
   {"organization","organisation"},{"organizations","organisations"},{"realize","realise"},{"realized","realised"},
   {"behavior","behaviour"},{"behaviors","behaviours"},{"traveling","travelling"},{"traveled","travelled"},
   {"analyze","analyse"},{"analyzed","analysed"},{"apologize","apologise"},{"apologized","apologised"},
   {"neighbor","neighbour"},{"neighbors","neighbours"},{"honor","honour"},{"honored","honoured"},
   {"canceled","cancelled"},{"counselor","counsellor"},{"defense","defence"},{"license","licence"},
   {"modeling","modelling"},{"pediatric","paediatric"},{"recognize","recognise"},{"recognized","recognised"},
   {"specialize","specialise"},{"summarize","summarise"},{"summarized","summarised"},
   {"utilize","utilise"},{"utilized","utilised"},{"gray","grey"},{"catalog","catalogue"},
   {"dialog","dialogue"},{"labor","labour"},{"flavor","flavour"},{"humor","humour"},{"programing","programming"}
  };

  static readonly Dictionary<string, string> Concise = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase) {
   {"in order to","to"},{"at this point in time","now"},{"due to the fact that","because"},
   {"in the event that","if"},{"a large number of","many"},{"make a decision","decide"},
   {"prior to","before"},{"in relation to","about"},{"at the present time","now"},
   {"as soon as possible","soon"},{"for the purpose of","for"},{"on a daily basis","daily"},
   {"subsequent to","after"},{"has the ability to","can"},{"in spite of the fact that","although"}
  };

  static string MatchCaps(string raw, string rep) {
   if (string.IsNullOrEmpty(raw) || string.IsNullOrEmpty(rep)) return rep;
   if (char.IsUpper(raw[0])) return char.ToUpperInvariant(rep[0]) + rep.Substring(1);
   return rep;
  }

  static void AddIssue(List<Issue> list, HashSet<string> ignored, int idx, string raw, string cat, string rep, string hint) {
   if (list.Count >= 80 || raw == rep) return;
   if (ignored != null && ignored.Contains(cat + ":" + raw)) return;
   list.Add(new Issue { Index = idx, Raw = raw, Category = cat, Replacement = rep, Hint = hint });
  }

  public static List<Issue> Inspect(string text, HashSet<string> ignored) {
   var list = new List<Issue>();
   if (string.IsNullOrEmpty(text)) return list;

   foreach (Match m in Regex.Matches(text, @"\b[A-Za-z]+(?:'[a-z]+)?\b")) {
    string w = m.Value;
    string rep;
    if (w == "i") AddIssue(list, ignored, m.Index, w, "Capital", "I", "Capitalise the pronoun I.");
    else if (Rules.TryGetValue(w, out rep)) AddIssue(list, ignored, m.Index, w, "AU Spelling", MatchCaps(w, rep), "Australian English spelling.");
   }
   foreach (Match m in Regex.Matches(text, @"\b(the|a|of|is|to|it|my|and|for|you|in|that|this|on)\s+\1\b", RegexOptions.IgnoreCase))
    AddIssue(list, ignored, m.Index, m.Value, "Grammar", m.Groups[1].Value, "Repeated word.");
   foreach (Match m in Regex.Matches(text, @"(?<=\S)[ \t]{2,}(?=\S)"))
    AddIssue(list, ignored, m.Index, m.Value, "Grammar", " ", "Remove extra spaces.");
   foreach (Match m in Regex.Matches(text, @"[ \t]+([,.!?;:])"))
    AddIssue(list, ignored, m.Index, m.Value, "Grammar", m.Groups[1].Value, "Remove space before punctuation.");
   foreach (Match m in Regex.Matches(text, @"[,!?](?=[A-Za-z])"))
    AddIssue(list, ignored, m.Index, m.Value, "Grammar", m.Value + " ", "Add a space after punctuation.");
   foreach (Match m in Regex.Matches(text, @"\b(should|could|would|might|must) of\b", RegexOptions.IgnoreCase))
    AddIssue(list, ignored, m.Index, m.Value, "Grammar", m.Groups[1].Value + " have", "Use 'have' instead of 'of'.");
   foreach (Match m in Regex.Matches(text, @"\b(he|she|it) (are|have|do|were)\b", RegexOptions.IgnoreCase)) {
    string v = m.Groups[2].Value.ToLowerInvariant();
    string f = v == "are" ? "is" : v == "have" ? "has" : v == "do" ? "does" : "was";
    AddIssue(list, ignored, m.Index, m.Value, "Grammar", m.Groups[1].Value + " " + f, "Subject-verb agreement.");
   }
   foreach (Match m in Regex.Matches(text, @"\b(they|we|you) (is|has|was|does)\b", RegexOptions.IgnoreCase)) {
    string v = m.Groups[2].Value.ToLowerInvariant();
    string f = v == "is" ? "are" : v == "has" ? "have" : v == "was" ? "were" : "do";
    AddIssue(list, ignored, m.Index, m.Value, "Grammar", m.Groups[1].Value + " " + f, "Subject-verb agreement.");
   }
   foreach (Match m in Regex.Matches(text, @"\ba (apple|hour|example|idea|event|option|email|opportunity|issue)\b", RegexOptions.IgnoreCase))
    AddIssue(list, ignored, m.Index, m.Value, "Grammar", MatchCaps(m.Value, "an " + m.Groups[1].Value), "Use 'an' before a vowel sound.");
   foreach (Match m in Regex.Matches(text, @"\b(your|their) (going|doing|trying|working|welcome|ready)\b", RegexOptions.IgnoreCase)) {
    string pref = m.Groups[1].Value.Equals("your", StringComparison.OrdinalIgnoreCase) ? "you're" : "they're";
    AddIssue(list, ignored, m.Index, m.Value, "Grammar", MatchCaps(m.Value, pref + " " + m.Groups[2].Value), "Check contraction.");
   }
   foreach (Match m in Regex.Matches(text, @"(?:^|[.!?]\s+|\r?\n)([a-z])")) {
    Group g = m.Groups[1];
    AddIssue(list, ignored, g.Index, g.Value, "Capital", g.Value.ToUpperInvariant(), "Capitalise the start of a sentence.");
   }
   foreach (var kv in Concise) {
    foreach (Match m in Regex.Matches(text, @"\b" + Regex.Escape(kv.Key) + @"\b", RegexOptions.IgnoreCase))
     AddIssue(list, ignored, m.Index, m.Value, "Clarity", MatchCaps(m.Value, kv.Value), "Shorter plain-English wording.");
   }

   list.Sort((a, b) => a.Index.CompareTo(b.Index));
   return list;
  }

  public static string ApplyAll(string text, List<Issue> issues) {
   string s = text;
   int last = s.Length;
   for (int i = issues.Count - 1; i >= 0; i--) {
    Issue it = issues[i];
    if (string.IsNullOrEmpty(it.Replacement) || it.Index + it.Raw.Length > last) continue;
    s = s.Substring(0, it.Index) + it.Replacement + s.Substring(it.Index + it.Raw.Length);
    last = it.Index;
   }
   return s;
  }
 }

 sealed class PopupForm : Form {
  readonly IntPtr sourceWindow;
  readonly Action<string> openFull;
  readonly TextBox editor = new TextBox();
  readonly FlowLayoutPanel issuePanel = new FlowLayoutPanel();
  readonly Label countLabel = new Label();
  readonly Button fixAllBtn = new Button();
  readonly HashSet<string> ignored = new HashSet<string>();
  List<Issue> currentIssues = new List<Issue>();
  Point dragOffset;
  bool dragging;

  protected override CreateParams CreateParams {
   get {
    CreateParams cp = base.CreateParams;
    cp.ClassStyle |= Native.CS_DROPSHADOW;
    return cp;
   }
  }

  public PopupForm(string initialText, IntPtr targetHwnd, Action<string> openFullApp) {
   sourceWindow = targetHwnd;
   openFull = openFullApp;
   FormBorderStyle = FormBorderStyle.None;
   StartPosition = FormStartPosition.CenterScreen;
   TopMost = true;
   ShowInTaskbar = false;
   BackColor = Color.White;
   ForeColor = Color.FromArgb(17, 24, 39);
   Font = new Font("Segoe UI", 10f);
   ClientSize = new Size(490, 520);
   KeyPreview = true;
   KeyDown += (s, e) => { if (e.KeyCode == Keys.Escape) Close(); };

   var root = new Panel { Dock = DockStyle.Fill, Padding = new Padding(1), BackColor = Color.FromArgb(229, 231, 235) };
   var inner = new Panel { Dock = DockStyle.Fill, BackColor = Color.White };
   root.Controls.Add(inner);
   Controls.Add(root);

   // Clean white draggable header with green/gold W badge
   var header = new Panel { Dock = DockStyle.Top, Height = 54, BackColor = Color.White, Padding = new Padding(12, 8, 10, 8) };
   header.Paint += (s, e) => {
    using (var pen = new Pen(Color.FromArgb(229, 231, 235))) e.Graphics.DrawLine(pen, 0, header.Height - 1, header.Width, header.Height - 1);
   };
   header.MouseDown += (s, e) => { if (e.Button == MouseButtons.Left) { dragging = true; dragOffset = e.Location; } };
   header.MouseMove += (s, e) => { if (dragging) Location = new Point(Left + e.X - dragOffset.X, Top + e.Y - dragOffset.Y); };
   header.MouseUp += (s, e) => dragging = false;

   var badge = new Panel { Size = new Size(34, 34), Location = new Point(12, 10), BackColor = Color.Transparent };
   badge.Paint += (s, e) => {
    e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
    using (var br = new SolidBrush(Color.FromArgb(13, 110, 90))) e.Graphics.FillEllipse(br, 1, 1, 31, 31);
    using (var p = new Pen(Color.FromArgb(245, 184, 46), 2.2f)) e.Graphics.DrawEllipse(p, 2, 2, 29, 29);
    using (var f = new Font("Georgia", 13f, FontStyle.Bold))
    using (var tb = new SolidBrush(Color.FromArgb(253, 230, 138)))
     e.Graphics.DrawString("W", f, tb, 6, 6);
   };
   var titleLbl = new Label { Text = "WattleWrite Check", Font = new Font("Segoe UI", 11f, FontStyle.Bold), AutoSize = true, Location = new Point(54, 9) };
   countLabel.Text = "Checking…";
   countLabel.Font = new Font("Segoe UI", 8.5f);
   countLabel.ForeColor = Color.FromArgb(95, 107, 122);
   countLabel.AutoSize = true;
   countLabel.Location = new Point(54, 29);

   var fullBtn = MakeButton("Full app", false, () => { openFull(editor.Text); Close(); });
   fullBtn.Size = new Size(80, 34);
   fullBtn.Location = new Point(352, 10);

   var closeBtn = MakeButton("×", false, Close);
   closeBtn.Size = new Size(36, 34);
   closeBtn.Location = new Point(440, 10);

   header.Controls.AddRange(new Control[] { badge, titleLbl, countLabel, fullBtn, closeBtn });

   // Footer bar
   var footer = new Panel { Dock = DockStyle.Bottom, Height = 58, BackColor = Color.FromArgb(245, 246, 248), Padding = new Padding(12, 9, 12, 9) };
   footer.Paint += (s, e) => {
    using (var pen = new Pen(Color.FromArgb(229, 231, 235))) e.Graphics.DrawLine(pen, 0, 0, footer.Width, 0);
   };
   fixAllBtn.Text = "Accept all";
   StyleBtn(fixAllBtn, false);
   fixAllBtn.Size = new Size(112, 40);
   fixAllBtn.Location = new Point(12, 9);
   fixAllBtn.Click += (s, e) => { editor.Text = AuChecker.ApplyAll(editor.Text, currentIssues); RefreshIssues(); };

   var copyBtn = MakeButton("Copy", false, () => { SetClip(editor.Text); Close(); });
   copyBtn.Size = new Size(92, 40);
   copyBtn.Location = new Point(226, 9);

   var pasteBtn = MakeButton("Accept & Paste", true, AcceptAndPaste);
   pasteBtn.Size = new Size(150, 40);
   pasteBtn.Location = new Point(326, 9);

   footer.Controls.AddRange(new Control[] { fixAllBtn, copyBtn, pasteBtn });

   // Text input box
   editor.Dock = DockStyle.Top;
   editor.Height = 132;
   editor.Multiline = true;
   editor.ScrollBars = ScrollBars.Vertical;
   editor.BorderStyle = BorderStyle.FixedSingle;
   editor.Font = new Font("Segoe UI", 10.5f);
   editor.Text = initialText ?? "";
   editor.TextChanged += (s, e) => RefreshIssues();

   // Scrollable suggestions list
   issuePanel.Dock = DockStyle.Fill;
   issuePanel.AutoScroll = true;
   issuePanel.FlowDirection = FlowDirection.TopDown;
   issuePanel.WrapContents = false;
   issuePanel.Padding = new Padding(10);
   issuePanel.BackColor = Color.White;

   inner.Controls.Add(issuePanel);
   inner.Controls.Add(editor);
   inner.Controls.Add(footer);
   inner.Controls.Add(header);

   RefreshIssues();
  }

  static void StyleBtn(Button b, bool primary) {
   b.FlatStyle = FlatStyle.Flat;
   b.FlatAppearance.BorderColor = primary ? Color.FromArgb(13, 110, 90) : Color.FromArgb(209, 213, 219);
   b.BackColor = primary ? Color.FromArgb(13, 110, 90) : Color.White;
   b.ForeColor = primary ? Color.White : Color.FromArgb(17, 24, 39);
   b.Font = new Font("Segoe UI", 9.5f, FontStyle.Bold);
   b.Cursor = Cursors.Hand;
  }

  static Button MakeButton(string text, bool primary, Action onClick) {
   var b = new Button { Text = text };
   StyleBtn(b, primary);
   b.Click += (s, e) => onClick();
   return b;
  }

  void RefreshIssues() {
   currentIssues = AuChecker.Inspect(editor.Text, ignored);
   countLabel.Text = currentIssues.Count == 0
    ? "All clear · Australian English"
    : currentIssues.Count + " suggestion" + (currentIssues.Count == 1 ? "" : "s") + " · Australian English";
   fixAllBtn.Visible = currentIssues.Count > 0;

   issuePanel.SuspendLayout();
   issuePanel.Controls.Clear();
   if (string.IsNullOrWhiteSpace(editor.Text)) {
    issuePanel.Controls.Add(new Label { Text = "Highlight text in any Windows app and press Ctrl+Alt+W, or type above.", AutoSize = true, MaximumSize = new Size(440, 0), ForeColor = Color.FromArgb(95, 107, 122), Padding = new Padding(4, 12, 4, 4) });
   } else if (currentIssues.Count == 0) {
    issuePanel.Controls.Add(new Label { Text = "No spelling or grammar issues found in Australian English.", AutoSize = true, MaximumSize = new Size(440, 0), ForeColor = Color.FromArgb(13, 110, 90), Font = new Font("Segoe UI", 10f, FontStyle.Bold), Padding = new Padding(4, 12, 4, 4) });
   } else {
    foreach (Issue item in currentIssues) {
     Issue captured = item;
     var card = new Panel { Width = 446, Height = 84, BackColor = Color.FromArgb(249, 250, 251), Margin = new Padding(0, 0, 0, 8), Padding = new Padding(10) };
     card.Paint += (s, e) => { using (var pen = new Pen(Color.FromArgb(229, 231, 235))) e.Graphics.DrawRectangle(pen, 0, 0, card.Width - 1, card.Height - 1); };
     var cat = new Label { Text = captured.Category + "  ·  " + captured.Hint, Font = new Font("Segoe UI", 8.5f, FontStyle.Bold), ForeColor = Color.FromArgb(13, 110, 90), AutoSize = true, Location = new Point(10, 7) };
     var diff = new Label { Text = "\"" + captured.Raw + "\"  →  \"" + captured.Replacement + "\"", Font = new Font("Segoe UI", 10f, FontStyle.Bold), AutoSize = true, MaximumSize = new Size(250, 24), Location = new Point(10, 29) };
     var acc = MakeButton("Accept", true, () => {
      if (captured.Index + captured.Raw.Length <= editor.Text.Length && editor.Text.Substring(captured.Index, captured.Raw.Length) == captured.Raw) {
       editor.Text = editor.Text.Substring(0, captured.Index) + captured.Replacement + editor.Text.Substring(captured.Index + captured.Raw.Length);
       RefreshIssues();
      }
     });
     acc.Size = new Size(88, 34);
     acc.Location = new Point(264, 40);
     var ign = MakeButton("Ignore", false, () => { ignored.Add(captured.Category + ":" + captured.Raw); RefreshIssues(); });
     ign.Size = new Size(78, 34);
     ign.Location = new Point(358, 40);
     card.Controls.AddRange(new Control[] { cat, diff, acc, ign });
     issuePanel.Controls.Add(card);
    }
   }
   issuePanel.ResumeLayout();
  }

  static void SetClip(string text) {
   for (int i = 0; i < 4; i++) {
    try { Clipboard.SetText(text ?? ""); return; } catch { Thread.Sleep(35); }
   }
  }

  void AcceptAndPaste() {
   string finalText = currentIssues.Count > 0 ? AuChecker.ApplyAll(editor.Text, currentIssues) : editor.Text;
   SetClip(finalText);
   Hide();
   if (sourceWindow != IntPtr.Zero) {
    Native.SetForegroundWindow(sourceWindow);
    Thread.Sleep(95);
    Native.SendCtrlKey(Native.VK_V);
   }
   Close();
  }
 }

 sealed class TrayHost : Form {
  const int HOTKEY_ID = 0x5757;
  readonly NotifyIcon tray = new NotifyIcon();
  PopupForm activePopup;

  public TrayHost() {
   ShowInTaskbar = false;
   WindowState = FormWindowState.Minimized;
   FormBorderStyle = FormBorderStyle.FixedToolWindow;
   Opacity = 0;
   Size = new Size(1, 1);

   tray.Icon = BuildWattleIcon();
   tray.Text = "WattleWrite 2.0.0 — Ctrl+Alt+W to check text";
   tray.Visible = true;
   tray.DoubleClick += (s, e) => LaunchApp("");

   var menu = new ContextMenuStrip();
   menu.Items.Add("Open WattleWrite", null, (s, e) => LaunchApp(""));
   menu.Items.Add("Check selected text (Ctrl+Alt+W)", null, (s, e) => TriggerCheck(false));
   menu.Items.Add("Open online (GitHub Pages)", null, (s, e) => OpenUrl("https://ebenappel.github.io/wattlewrite/"));
   menu.Items.Add(new ToolStripSeparator());
   menu.Items.Add("Quit WattleWrite tray", null, (s, e) => ExitApp());
   tray.ContextMenuStrip = menu;

   Load += (s, e) => {
    Hide();
    if (!Native.RegisterHotKey(Handle, HOTKEY_ID, Native.MOD_CONTROL | Native.MOD_ALT | Native.MOD_NOREPEAT, Native.VK_W))
     Native.RegisterHotKey(Handle, HOTKEY_ID, Native.MOD_CONTROL | Native.MOD_ALT, Native.VK_W);
   };
   FormClosed += (s, e) => { Native.UnregisterHotKey(Handle, HOTKEY_ID); tray.Visible = false; tray.Dispose(); };
  }

  static Icon BuildWattleIcon() {
   try {
    Icon exeIcon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
    if (exeIcon != null) return exeIcon;
   } catch { }
   using (var bmp = new Bitmap(32, 32))
   using (var g = Graphics.FromImage(bmp)) {
    g.SmoothingMode = SmoothingMode.AntiAlias;
    using (var br = new SolidBrush(Color.FromArgb(13, 110, 90))) g.FillEllipse(br, 1, 1, 30, 30);
    using (var pen = new Pen(Color.FromArgb(245, 184, 46), 2.5f)) g.DrawEllipse(pen, 2, 2, 28, 28);
    using (var f = new Font("Georgia", 13f, FontStyle.Bold))
    using (var tb = new SolidBrush(Color.FromArgb(253, 230, 138)))
     g.DrawString("W", f, tb, 5, 5);
    return Icon.FromHandle(bmp.GetHicon());
   }
  }

  protected override void WndProc(ref Message m) {
   if (m.Msg == Native.WM_HOTKEY && m.WParam.ToInt32() == HOTKEY_ID) {
    TriggerCheck(true);
    return;
   }
   base.WndProc(ref m);
  }

  static string ReadClipboardSafe() {
   for (int i = 0; i < 4; i++) {
    try { if (Clipboard.ContainsText()) return Clipboard.GetText(); return ""; } catch { Thread.Sleep(35); }
   }
   return "";
  }

  void TriggerCheck(bool captureSelection) {
   IntPtr fg = Native.GetForegroundWindow();
   if (captureSelection) {
    Native.SendCtrlKey(Native.VK_C);
    Thread.Sleep(110);
   }
   string text = ReadClipboardSafe();
   if (activePopup != null && !activePopup.IsDisposed) activePopup.Close();
   activePopup = new PopupForm(text, fg, t => LaunchApp(string.IsNullOrEmpty(t) ? "" : "?text=" + Uri.EscapeDataString(t.Substring(0, Math.Min(t.Length, 1800)))));
   activePopup.Show();
   activePopup.Activate();
  }

  public static void LaunchApp(string query) {
   string htmlPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "index.html");
   string page = File.Exists(htmlPath)
    ? new Uri(htmlPath).AbsoluteUri + query
    : "https://ebenappel.github.io/wattlewrite/" + query;
   foreach (string folder in new[] { "ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA" }) {
    string root = Environment.GetEnvironmentVariable(folder);
    if (string.IsNullOrEmpty(root)) continue;
    foreach (string exe in new[] { @"Microsoft\Edge\Application\msedge.exe", @"Google\Chrome\Application\chrome.exe" }) {
     string path = Path.Combine(root, exe);
     if (File.Exists(path)) {
      try { Process.Start(path, "--app=\"" + page + "\""); return; } catch { }
     }
    }
   }
   OpenUrl(page);
  }

  static void OpenUrl(string u) {
   try { Process.Start(new ProcessStartInfo(u) { UseShellExecute = true }); } catch { }
  }

  void ExitApp() { Close(); Application.Exit(); }
 }

 static class Launch {
  [STAThread]
  static void Main(string[] args) {
   bool trayOnly = false;
   foreach (string a in args) if (a.Equals("--tray", StringComparison.OrdinalIgnoreCase)) trayOnly = true;

   bool createdNew;
   using (var mutex = new Mutex(true, "Local\\WattleWrite_Tray_v2", out createdNew)) {
    if (!createdNew) {
     if (!trayOnly) TrayHost.LaunchApp("");
     return;
    }
    Application.EnableVisualStyles();
    Application.SetCompatibleTextRenderingDefault(false);
    if (!trayOnly) TrayHost.LaunchApp("");
    Application.Run(new TrayHost());
   }
  }
 }
}
