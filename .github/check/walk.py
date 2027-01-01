"""Opens the app, walks through the welcome, then each page. Fails if it closes."""
import re
import subprocess
import sys
import time

APP = 'be.hddev.signidol'
START = ['shell', 'monkey', '-p', APP, '-c', 'android.intent.category.LAUNCHER', '1']
GO_ON = ('Skip', 'Continue', 'Let’s go!', 'Later', 'Not now', 'Close')


def adb(*args):
    return subprocess.run(['adb', *args], capture_output=True, timeout=60).stdout


def attribute(node, name):
    return re.search(rf' {name}="([^"]*)"', node).group(1)


def texts():
    adb('shell', 'rm', '-f', '/sdcard/ui.xml')
    adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml')
    xml = adb('shell', 'cat', '/sdcard/ui.xml').decode(errors='replace')
    found = []
    for node in re.findall(r'<node [^>]*>', xml):
        text = attribute(node, 'text') or attribute(node, 'content-desc')
        x1, y1, x2, y2 = map(int, re.findall(r'\d+', attribute(node, 'bounds')))
        if text:
            found.append((text, (x1 + x2) // 2, (y1 + y2) // 2))
    return found


def check(step):
    with open(f'shots/{step}.png', 'wb') as picture:
        picture.write(adb('exec-out', 'screencap', '-p'))
    if not adb('shell', 'pidof', APP).strip():
        print('CLOSED at', step)
        sys.exit(1)
    seen = texts()
    print(step, '|', ' / '.join(text for text, _, _ in seen)[:400], flush=True)
    return seen


adb('shell', 'pm', 'grant', APP, 'android.permission.CAMERA')
adb(*START)
time.sleep(25)
for number in range(8):
    seen = check(f'welcome-{number}')
    button = next((one for one in seen if one[0] in GO_ON), None)
    if not button:
        break
    adb('shell', 'input', 'tap', str(button[1]), str(button[2]))
    time.sleep(4)

for page in ('', 'settings', 'language', 'account', 'plus', 'code', 'training', 'selfie'):
    link = f'signidol:///{page}'
    adb('shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', link, APP)
    time.sleep(7)
    check(f'page-{page or "home"}')

adb('shell', 'am', 'force-stop', APP)
adb(*START)
time.sleep(15)
check('second-start')
print('OK, never closed')
