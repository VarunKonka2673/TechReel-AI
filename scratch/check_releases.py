import urllib.request
import re
import ssl

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

url = "https://github.com/portalcorp/pgvector_compiled/releases/expanded_assets/v0.16.19"
req = urllib.request.Request(
    url,
    headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
)

try:
    with urllib.request.urlopen(req, context=ctx) as response:
        html = response.read().decode("utf-8")
        # Find all download links matching /releases/download/...
        links = re.findall(r'href="([^"]+)"', html)
        print("Found links:")
        for link in set(links):
            if "download" in link or "zip" in link:
                print(f"https://github.com{link}" if link.startswith("/") else link)
except Exception as e:
    print(f"Error: {e}")
