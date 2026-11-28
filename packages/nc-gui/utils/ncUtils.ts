export const isEeUI = false

// FanJam: Per-column timezones (`column.meta.timezone`) are an EE feature upstream, but FanJam needs
// them so that date/time columns are displayed and entered in the timezone of the event rather
// than the timezone of the user's browser. The backend sets the timezone on each column, so the UI
// for configuring it stays gated behind `isEeUI`.
export const isColumnTimezoneEnabled = true
export const TOKEN_REFRESH_PROGRESS_KEY = 'nc-token-refresh-progress'
