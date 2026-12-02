#!/bin/zsh

SCRIPT_DIR="${0:A:h}"
SITE_DIR="$SCRIPT_DIR/dist"
PORT="4190"

existing_pid=$(/usr/sbin/lsof -tiTCP:${PORT} -sTCP:LISTEN 2>/dev/null)
if [[ -n "$existing_pid" ]]; then
  /bin/kill "$existing_pid" 2>/dev/null
  /bin/sleep 1
fi

/usr/bin/nohup /Library/Frameworks/Python.framework/Versions/3.15/bin/python3 \
  -m http.server "$PORT" \
  --bind 127.0.0.1 \
  --directory "$SITE_DIR" \
  >"/tmp/studiogrid-${PORT}.log" 2>&1 &

ready=""
for attempt in {1..20}; do
  if /usr/bin/curl --silent --fail --max-time 1 "http://127.0.0.1:${PORT}/index.html?v=38" >/dev/null; then
    ready="yes"
    break
  fi
  /bin/sleep 0.25
done

if [[ -z "$ready" ]]; then
  echo "Ошибка: локальный сервер не запустился."
  echo "Лог: /tmp/studiogrid-${PORT}.log"
  read -k 1
  exit 1
fi

/usr/bin/open "http://127.0.0.1:${PORT}/index.html?v=38"

echo "Studiogrid запущен: http://127.0.0.1:${PORT}/index.html?v=38"
echo "Это окно можно закрыть."
