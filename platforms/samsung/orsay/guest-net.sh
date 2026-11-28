#!/bin/sh
# TTY del OVA: smarttv / 1q2w3E. DHCP eth1 + HTTP local para el EMP.
# Despues: sudo reboot y NO volver a Ctrl+Alt+F2.

set -e
IFACE=eth1
APP="/home/smarttv/Apps/LegacyPlayer"
sudo dhclient "$IFACE" || true
printf '%s\n' \
	'auto lo' \
	'iface lo inet loopback' \
	'auto eth1' \
	'iface eth1 inet dhcp' | sudo tee /etc/network/interfaces

RC=/etc/rc.local
if [ ! -f "$RC" ]; then
	printf '%s\n' '#!/bin/sh -e' 'exit 0' | sudo tee "$RC" >/dev/null
	sudo chmod +x "$RC"
fi
if ! grep -q guest-http.py "$RC" 2>/dev/null; then
	sudo sed -i 's|^exit 0|python '"$APP"'/guest-http.py >>/tmp/guest-http.log 2>\&1 \&\nexit 0|' "$RC"
fi
echo 'Listo. sudo reboot'
echo 'Luego URL: http://127.0.0.1:8080/media/video.mp4'
