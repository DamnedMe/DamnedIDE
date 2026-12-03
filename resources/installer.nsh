; Context-menu integration for Windows (per-user): right-clicking a folder or
; the empty area inside a folder offers "Open with Ideal". The file
; association for .md is handled by electron-builder's fileAssociations.

!macro customInstall
  ; keys written by the installers before the rename (DamnedIDE)
  DeleteRegKey HKCU "Software\Classes\Directory\shell\DamnedIDE"
  DeleteRegKey HKCU "Software\Classes\Directory\Background\shell\DamnedIDE"

  WriteRegStr HKCU "Software\Classes\Directory\shell\Ideal" "" "Open with Ideal"
  WriteRegStr HKCU "Software\Classes\Directory\shell\Ideal" "Icon" "$INSTDIR\Ideal.exe,0"
  WriteRegStr HKCU "Software\Classes\Directory\shell\Ideal\command" "" '"$INSTDIR\Ideal.exe" "%1"'

  WriteRegStr HKCU "Software\Classes\Directory\Background\shell\Ideal" "" "Open with Ideal"
  WriteRegStr HKCU "Software\Classes\Directory\Background\shell\Ideal" "Icon" "$INSTDIR\Ideal.exe,0"
  WriteRegStr HKCU "Software\Classes\Directory\Background\shell\Ideal\command" "" '"$INSTDIR\Ideal.exe" "%V"'
!macroend

!macro customUnInstall
  DeleteRegKey HKCU "Software\Classes\Directory\shell\Ideal"
  DeleteRegKey HKCU "Software\Classes\Directory\Background\shell\Ideal"
!macroend
