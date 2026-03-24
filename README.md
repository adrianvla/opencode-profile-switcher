# Openswitch
Opencode profile switcher

### Usage
```sh
  node switcher.js                        # list profiles
  node switcher.js list                   # list profiles
  node switcher.js use <profile>          # switch profile
  node switcher.js <profile>              # switch profile (shorthand)
  node switcher.js use <profile> --no-current  # switch without saving current
```

Looks like this:
```sh
~ % openswitch
opencode dir : /Users/admin/.config/opencode
current      : Superpowers

Available profiles:
  OmO  (/Users/admin/.config/opencode_OmO)
  Superpowers *  (/Users/admin/.config/opencode_Superpowers)
  vanilla  (/Users/admin/.config/opencode_vanilla)
```

To make the command available everywhere on your system, run
```sh
npm link
```
No warranty, MIT license.
