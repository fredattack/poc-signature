#!/bin/bash
# The emulator has an x86_64 processor: the app looks for its libraries under
# that name inside the APK. Put the ones of the phones where Android would
# extract them. The APK itself does not change.
set -e
unzip -qo app-release.apk 'lib/arm64-v8a/*' -d libs
adb root; sleep 5; adb wait-for-device
dir=$(adb shell pm path be.hddev.signidol | head -1 | sed 's/^package://; s#/base.apk.*##' | tr -d '\r')
adb shell mkdir -p "$dir/lib/arm64"
adb push libs/lib/arm64-v8a/. "$dir/lib/arm64/"
adb shell "chown -R system:system $dir/lib; chmod 755 $dir/lib $dir/lib/arm64 $dir/lib/arm64/*; restorecon -R $dir"
adb shell ls "$dir/lib/arm64" | wc -l
