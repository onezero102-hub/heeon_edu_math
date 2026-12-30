import WebKit
import AppKit
// args: url outdir ; reads steps from stdin lines: name|w|h|waitSeconds|js
class D: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
  func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) { print("JS:", m.body) }
}
let app = NSApplication.shared; app.setActivationPolicy(.accessory)
let cfg = WKWebViewConfiguration(); let d = D()
cfg.websiteDataStore = .nonPersistent(); cfg.mediaTypesRequiringUserActionForPlayback = []
cfg.userContentController.add(d, name: "log")
cfg.userContentController.addUserScript(WKUserScript(source: "window.onerror=(m,s,l)=>webkit.messageHandlers.log.postMessage('ERR '+m+' @'+l);window.onunhandledrejection=e=>webkit.messageHandlers.log.postMessage('REJ '+e.reason)", injectionTime: .atDocumentStart, forMainFrameOnly: true))
let win = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1180, height: 820), styleMask: [.borderless], backing: .buffered, defer: false)
let web = WKWebView(frame: win.contentView!.bounds, configuration: cfg); win.contentView = web; win.orderFrontRegardless()
let out = CommandLine.arguments[2]
var steps: [[String]] = []; while let l = readLine() { if !l.isEmpty { steps.append(l.split(separator: "|", maxSplits: 4, omittingEmptySubsequences: false).map(String.init)) } }
web.load(URLRequest(url: URL(string: CommandLine.arguments[1])!))
func next(_ i: Int) {
  if i >= steps.count { exit(0) }
  let s = steps[i]; win.setContentSize(NSSize(width: Double(s[1])!, height: Double(s[2])!))
  DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) {
    web.evaluateJavaScript("(()=>{\(s[4])})()") { r, e in
      if let r = r { print(s[0], "=>", r) }; if let e = e { print(s[0], "EVALERR", e) }
      DispatchQueue.main.asyncAfter(deadline: .now() + Double(s[3])!) {
        web.takeSnapshot(with: nil) { im, _ in
          if s[0].first != "_", let im = im, let t = im.tiffRepresentation, let b = NSBitmapImageRep(data: t) { try? b.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: out + "/" + s[0] + ".png")) }
          next(i + 1)
        } } } } }
DispatchQueue.main.asyncAfter(deadline: .now() + 4) { next(0) }
app.run()
