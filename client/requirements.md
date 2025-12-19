## Packages
react-plotly.js | For rendering the validation charts (Plotly JSON)
plotly.js | Core plotly library required by react-plotly.js
framer-motion | For smooth page transitions and UI animations
clsx | For conditional class merging (often used with tailwind-merge)
tailwind-merge | Utility for merging tailwind classes safely

## Notes
File uploads use multipart/form-data on POST /api/jobs
Charts data comes as JSON in the `validation_charts` field of the job object
Logs are an array of strings in the `logs` field
