"""Prepare the user's approved input outside version control."""
from pathlib import Path
import shutil, subprocess, re, json, sys
import pymupdf

source = Path(sys.argv[1]).resolve(strict=True)
doc = pymupdf.open(source)
assert len(doc) == 1
page = doc[0]
text = page.get_text()
assert "AMINE BEN MANSOUR" in text and "PROMAN" in text
phone, = re.findall(r"\b0[67](?:[ .]\d{2}){4}\b", text)
email, = re.findall(r"[\w.+-]+@[\w.-]+\.[a-zA-Z]+", text)
linkedin, = [a["uri"] for a in page.get_links() if re.fullmatch(r"https://www\.linkedin\.com/in/[\w%-]+/?",a.get("uri",""))]
out = Path(".qa-private/site")
out.mkdir(parents=True,exist_ok=True)
shutil.copyfile(source, out/"cv.pdf")
assert source.read_bytes() == (out/"cv.pdf").read_bytes()
(out/"contact.json").write_text(json.dumps(dict(phone=phone,email=email,linkedin=linkedin)), encoding="utf-8")
subprocess.run(["pdftoppm","-scale-to","1680","-singlefile","-png",str(source),str(out/"cv")],check=True)
print("Single-page original, email, phone and LinkedIn checked. Local copy identical.")
