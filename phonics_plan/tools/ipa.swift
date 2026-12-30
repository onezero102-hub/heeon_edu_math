import AVFoundation
// stdin: name|text|ipa ; args: outdir voiceId rate
let a = CommandLine.arguments; let syn = AVSpeechSynthesizer()
if a.count < 3 { for v in AVSpeechSynthesisVoice.speechVoices() where v.language == "en-US" { print(v.identifier, v.name, v.quality.rawValue) }; exit(0) }
var jobs: [[String]] = []; while let l = readLine() { jobs.append(l.split(separator: "|", omittingEmptySubsequences: false).map(String.init)) }
func next(_ i: Int) {
  if i >= jobs.count { exit(0) }
  let j = jobs[i]; let s = NSMutableAttributedString(string: j[1])
  if !j[2].isEmpty { s.addAttribute(NSAttributedString.Key(AVSpeechSynthesisIPANotationAttribute), value: j[2], range: NSRange(location: 0, length: s.length)) }
  let u = AVSpeechUtterance(attributedString: s); u.voice = AVSpeechSynthesisVoice(identifier: a[2]); u.rate = Float(a[3])!
  var f: AVAudioFile?; var done = false
  syn.write(u) { b in guard let p = b as? AVAudioPCMBuffer else { return }
    if p.frameLength == 0 { if !done { done = true; f = nil; DispatchQueue.main.async { next(i+1) } }; return }
    if f == nil { f = try? AVAudioFile(forWriting: URL(fileURLWithPath: a[1]+"/"+j[0]+".caf"), settings: p.format.settings, commonFormat: p.format.commonFormat, interleaved: p.format.isInterleaved) }
    try? f?.write(from: p) }
}
next(0); RunLoop.main.run(until: Date().addingTimeInterval(150)); print("timeout")
