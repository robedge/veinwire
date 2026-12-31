#!/bin/zsh
cd -- "${0:A:h}" || exit 1
export PATH="$HOME/.local/bin:$HOME/.t3/bin:/opt/homebrew/bin:$PATH"
exec ./veinwire --all
