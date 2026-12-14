# ATLAS Android

Native Android application for ATLAS by DIMA.

- Native splash screen and navigation
- DIMA ONE shared account registration/login via the DIMA ONE auth service
- Public web search via the ATLAS search API
- Academic search via OpenAlex
- ATLAS Intelligence connection
- Profile, recent searches and settings

Build: `cd android-app && gradle assembleDebug`

The DIMA ONE identity is shared server-side; Android apps keep separate local sessions for security. Search and AI availability depends on the connected Cloudflare services.