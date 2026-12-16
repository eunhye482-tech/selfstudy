#!/bin/bash
set -e
N=$1; D=/home/user/midterm/mock/intermediate/$N
mkdir -p $D
LEVEL=mid python3 /home/user/work/build.py $N $D >/dev/null
cd /tmp && node /home/user/work/pdf.js $D/intermediate-mock-$N.pdf $N 중급
echo "$N: $(pdfinfo $D/intermediate-mock-$N.pdf | grep Pages)"
