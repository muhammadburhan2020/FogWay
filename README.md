Fogway is a client-side Progressive Web Application (PWA) designed as a private, on-device camera enhancer for fog and night driving 
index.html
9
 
manifest.webmanifest
4
 Operating entirely within the browser with zero backend transmission or cloud uploads 
index.html
9
 
manifest.webmanifest
4
 Fogway processes live video feeds and test imagery locally using WebGL-accelerated shaders or a 2D canvas fallback.

The system architecture is structured around a modular client-side layout containing an application shell, an initialization bootstrap sequence 
app.js
1
 multi-modal input ingestion, parameter presets 
app.js
6
 and persistent state management via localStorage 
app.js
4

Title: Fogway System Architecture Overview
(https://github.com/user-attachments/files/36965331/muhammadburhan2020_FogWay._.DeepWiki.html)
1.1. PWA Shell & Application Bootstrap
The application environment is configured through a PWA manifest 
manifest.webmanifest
1-10
 specifying standalone display modes and application themes, coupled with a responsive single-page document structure 
index.html
1-14
 Upon loading, app.js executes an immediately-invoked function expression (IIFE) that verifies secure browser contexts, binds DOM elements, handles screen wake locks to prevent device sleep during driving, and restores previous user preferences 
app.js
1-5

For deep technical details regarding the Progressive Web App configuration, SPA document layout, and the IIFE startup sequence, see PWA Shell & Application Bootstrap.

Sources: manifest.webmanifest:1-10, index.html:1-95, app.js:1-5

1.2. Input Sources, Presets & State Persistence
Fogway ingests visual data from multiple runtime sources: live device video feeds (startCamera), user-uploaded local photographs (loadPhotoFile), and a procedural real-time fog simulation canvas (createFogDemoCanvas). Parameter adjustments are managed through predefined tuning configurations (PRESETS) [app.js:6-151] and persisted across sessions using browser localStorage keyed under fogway_settings_v1 
app.js
4

For comprehensive documentation on input source routing, preset definitions, and state serialization routines, see Input Sources, Presets & State Persistence.

Sources: app.js:4-151, index.html:63-88
