#!/bin/bash

# === CONFIGURATION ===
ROOT_DIR="$(pwd)/.."
BUILD_DIR="$ROOT_DIR/build"

APP_NAME="Fitness"
APP_VERSION="1.0.0"

REMOTE="npt"
REMOTE_DIR="/root/apps/$APP_NAME"
REMOTE_BUILD_DIR="$REMOTE_DIR/bundle"

PM2_CONFIG="/root/apps/ecosystem.config.js"

# === UTILITY FUNCTIONS ===
function error() {
  echo -e "\033[31m$(date '+%Y-%m-%d %H:%M:%S') - ERROR: $1\033[0m"
}

function info() {
  echo -e "\033[32m$(date '+%Y-%m-%d %H:%M:%S') - INFO: $1\033[0m"
}

function warning() {
  echo -e "\033[33m$(date '+%Y-%m-%d %H:%M:%S') - WARNING: $1\033[0m"
}

# === MAIN FUNCTIONS ===
# Build the application
function build() {
  info "Building the application..."
  mkdir -p "$BUILD_DIR"
  cd "$ROOT_DIR" || exit 1
  meteor build $BUILD_DIR --architecture os.linux.x86_64 
  if [ $? -ne 0 ]; then
    error "Build failed. Please check the output for errors."
    exit 1
  fi
  info "Build completed successfully."
}

# Send the build to the remote server
function send_build() {
  info "Sending build to remote server..."
  scp -r "$BUILD_DIR/$APP_NAME.tar.gz" "$REMOTE:$REMOTE_DIR"
  if [ $? -ne 0 ]; then
    error "Failed to send build to remote server."
    exit 1
  fi
  info "Build sent successfully."
}

# Deploy the application on the remote server
function deploy() {
  info "Deploying the application on the remote server..."
  ssh $REMOTE << EOF
  set -e
  export NVM_DIR="\$HOME/.nvm"
  [ -s "\$NVM_DIR/nvm.sh" ] && \. "\$NVM_DIR/nvm.sh"
  nvm use default
  cd "$REMOTE_DIR"
  tar -xzf "$APP_NAME.tar.gz"
  cd bundle/programs/server
  npm install --omit=dev
  echo "==> Restarting the application..."
  pm2 reload $PM2_CONFIG --update-env || pm2 start $PM2_CONFIG
EOF

  if [ $? -ne 0 ]; then
    error "Deployment failed. Please check the output for errors."
    exit 1
  fi
  info "Deployment completed successfully."
}


function main() {
  # if --deploy-only is passed, skip the build step

  if [[ "$1" == "--deploy-only" ]]; then
    info "Skipping build step as --deploy-only is specified."
  else
    build
  fi
  send_build
  deploy
}

# === ENTRY POINT ===
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
  if [[ -z "$1" ]]; then
    main
  else
    main "$1"
  fi
fi
