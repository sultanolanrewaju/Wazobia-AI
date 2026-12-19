#!/bin/bash

read -r -p "Enter Commit message: " message

git add .

sleep 1

git commit -m "$message"

git push -u origin main
