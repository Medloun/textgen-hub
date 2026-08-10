#!/bin/bash 
# scripts/resume-services.sh 
for f in src/services/*.ts; do 
echo "=== $f ===" 
claude -p "resume ce fichier en une phrase : $(cat $f)" 
done 