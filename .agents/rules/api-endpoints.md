# Authoritative API Calling Rule

Whenever calling any API in this project:
- Base URL: `https://192.168.1.42:8443/rest/`
- NEVER call `http://localhost:3000/api/`
- Every new API endpoint given by the user must be called exclusively with `https://192.168.1.42:8443/rest/`
- Zero dummy data, mock responses, or fake fallback calculations.
