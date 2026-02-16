## Packages
recharts | For visualizing financial data (pie charts, bar charts)
framer-motion | For smooth page transitions and micro-interactions
date-fns | For date formatting and manipulation
react-hook-form | For efficient form handling
zod | For schema validation (already in base, but emphasizing usage)
@hookform/resolvers | For connecting Zod to React Hook Form

## Notes
- Authentication uses a custom hook `useAuth` wrapping the API endpoints.
- Recharts requires ResponsiveContainer for proper resizing.
- Theme uses CSS variables for easy dark mode switching.
- Tailwind config needs to extend font family to include 'Outfit' and 'DM Sans'.
