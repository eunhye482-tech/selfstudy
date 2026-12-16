#!/bin/bash
set -e
N=$1; D=/home/user/midterm/mock/elementary/$N
mkdir -p $D
python3 /home/user/work/build.py $N $D >/dev/null
cd /tmp && node /home/user/work/pdf.js $D/elementary-mock-$N.pdf $N
echo "$N: $(pdfinfo $D/elementary-mock-$N.pdf | grep Pages)"
