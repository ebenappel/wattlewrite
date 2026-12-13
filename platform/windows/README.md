# Wattle Suite Windows publisher signing 1.0.1

This is a build tool, not an app update. It does not replace the public downloads. No certificate, private key or account password is included. The app versions remain WattleWrite 1.0.0, Iris 3.2.0, FileWorks 3.5.0 and CineVault v194.

## On the publisher's Windows PC

1. Use a trusted code-signing certificate issued to the publisher. Its private key must be available through the current user's Personal certificate store, for example through the issuer's hardware token software. Keep that key private. A GitHub access token is not a publisher certificate.
2. Install the Windows SDK Signing Tools and NSIS 3.08 or later. Use an internet connection for certificate validation and timestamping. Follow Windows policy for running reviewed scripts.
3. Extract the entire kit to a new folder. Double-click Sign Windows installers.cmd. If multiple certificates are installed, run .\Sign-Suite.ps1 -Thumbprint YOUR_CERTIFICATE_THUMBPRINT from PowerShell in the extracted directory instead. The thumbprint selects the certificate, not the signature algorithm.
4. Only use the Signed folder after success. It contains four installers, their ZIPs, SHA256SUMS.txt and Publisher.txt. Check the publisher shown under Properties > Digital Signatures. Test install, launch and uninstall on a separate Windows PC before publishing. Keep the previous releases available until this passes.

Release maintainers: run bash windows.sh from the original suite build workspace to prepare new inputs. The script uses the suite build paths, including the Windows SDK speech reference. The downloadable kit already includes these compiled inputs. The repository source alone does not include the binaries. Run .\Sign-Suite.ps1 -CheckInputs to check for accidental changes without signing. The checksum list is not independent proof of origin.

The build signs five program files, four uninstallers and four setup files. It requires SHA-256 file signatures and RFC 3161 timestamps, checks the exact publisher certificate and Windows trust result, and rejects SignTool warnings. No files are automatically uploaded. Signing does not guarantee that every Windows reputation warning disappears.

## Technical references

- Microsoft SignTool: https://learn.microsoft.com/en-us/windows/win32/seccrypto/signtool
- NSIS compiler hooks: https://nsis.sourceforge.io/Docs/Chapter5.html
- NSIS uninstaller signing: https://nsis.sourceforge.io/Signing_an_Uninstaller
