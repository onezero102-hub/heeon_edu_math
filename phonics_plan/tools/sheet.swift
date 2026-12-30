import AppKit
let a = CommandLine.arguments; let d = a[1]; let W = 1800.0
var x = 0.0, y = 0.0, rows: [(String,Double,Double,Double,Double)] = []; let H = 400.0
for n in a[3...] { let i = NSImage(contentsOfFile: d+"/"+n+".png")!; let w = H*i.size.width/i.size.height; if x+w > W { x = 0; y += H+8 }; rows.append((n,x,y,w,H)); x += w+8 }
let T = y+H; let im = NSImage(size: NSSize(width: W, height: T)); im.lockFocus()
for r in rows { NSImage(contentsOfFile: d+"/"+r.0+".png")!.draw(in: NSRect(x: r.1, y: T-r.2-r.4, width: r.3, height: r.4)) }
im.unlockFocus(); try! NSBitmapImageRep(data: im.tiffRepresentation!)!.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: d+"/"+a[2]))
