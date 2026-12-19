#!/bin/zsh

SITE_DIR="${0:A:h}/dist"
PORT=8766
URL="http://127.0.0.1:${PORT}/"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 is required to open this local website."
  read "?Press Return to close..."
  exit 1
fi

if lsof -nP -iTCP:${PORT} -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Port ${PORT} is already in use. Close the other local server and try again."
  read "?Press Return to close..."
  exit 1
fi

python3 -m http.server "${PORT}" --bind 127.0.0.1 --directory "$SITE_DIR" &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null' EXIT INT TERM

for attempt in {1..40}; do
  if curl --silent --fail "$URL" >/dev/null; then
    open "$URL"
    break
  fi
  sleep 0.25
done

echo "Ghaam Technologies (v2 concept) is running at ${URL}"
echo "Leave this window open while using the site. Press Control-C to stop."
wait "$SERVER_PID"
