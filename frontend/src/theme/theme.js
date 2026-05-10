import { createTheme } from "@mui/material/styles";

export const getTheme = (mode) => createTheme({
  palette: {
    mode,
    primary: {
      main: "#2EB29B", // Medical Teal
      light: "#63E3CD",
      dark: "#00826C",
      contrastText: "#ffffff",
    },
    secondary: {
      main: mode === 'light' ? "#F8F9FA" : "#1E293B",
      dark: mode === 'light' ? "#E9ECEF" : "#0F172A",
    },
    background: {
      default: mode === 'light' ? "#FDFDFD" : "#0F172A",
      paper: mode === 'light' ? "#FFFFFF" : "#1E293B",
    },
    text: {
      primary: mode === 'light' ? "#1A1A1A" : "#F8F9FA",
      secondary: mode === 'light' ? "#666666" : "#94A3B8",
    },
    divider: mode === 'light' ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.08)",
  },

  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
    },
  },

  shape: {
    borderRadius: 12,
  },

  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          padding: "8px 20px",
          transition: "all 0.3s ease",
          "&:hover": {
            transform: "translateY(-1px)",
            boxShadow: mode === 'light' ? "0 4px 12px rgba(46, 178, 155, 0.2)" : "0 4px 12px rgba(46, 178, 155, 0.4)",
          },
        },
        containedPrimary: {
          background: "linear-gradient(135deg, #2EB29B 0%, #00826C 100%)",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          boxShadow: mode === 'light' ? "0 8px 30px rgba(0,0,0,0.04)" : "0 8px 30px rgba(0,0,0,0.2)",
          transition: "all 0.3s ease",
          border: mode === 'light' ? "1px solid #F1F1F1" : "1px solid rgba(255,255,255,0.05)",
          backgroundImage: 'none',
          "&:hover": {
            boxShadow: mode === 'light' ? "0 12px 40px rgba(0,0,0,0.08)" : "0 12px 40px rgba(0,0,0,0.3)",
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiInputBase-input:-webkit-autofill": {
            WebkitBoxShadow: `0 0 0 100px ${mode === 'light' ? "#FFFFFF" : "#1E293B"} inset !important`,
            WebkitTextFillColor: `${mode === 'light' ? "#1A1A1A" : "#F8F9FA"} !important`,
            caretColor: mode === 'light' ? "#1A1A1A" : "#F8F9FA",
            borderRadius: "inherit",
          },
          "& .MuiInputBase-input:-webkit-autofill:hover, & .MuiInputBase-input:-webkit-autofill:focus, & .MuiInputBase-input:-webkit-autofill:active": {
            WebkitBoxShadow: `0 0 0 100px ${mode === 'light' ? "#FFFFFF" : "#1E293B"} inset !important`,
          },
          "& .MuiOutlinedInput-root": {
            borderRadius: 12,
            transition: "all 0.2s ease",
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "#2EB29B",
            },
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: mode === 'light' ? "rgba(255, 255, 255, 0.8)" : "rgba(15, 23, 42, 0.8)",
          backdropFilter: "blur(10px)",
          color: mode === 'light' ? "#1A1A1A" : "#F8F9FA",
          boxShadow: "none",
          borderBottom: mode === 'light' ? "1px solid #F1F1F1" : "1px solid rgba(255,255,255,0.08)",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        }
      }
    }
  },

  typography: {
    fontFamily: "'Outfit', 'Poppins', sans-serif",
    h1: {
      fontWeight: 700,
      fontSize: "3.5rem",
      lineHeight: 1.2,
      "@media (max-width:960px)": { fontSize: "2.8rem" },
      "@media (max-width:600px)": { fontSize: "2.2rem" },
    },
    h2: {
      fontWeight: 700,
      fontSize: "2.5rem",
      lineHeight: 1.3,
      "@media (max-width:960px)": { fontSize: "2.1rem" },
      "@media (max-width:600px)": { fontSize: "1.8rem" },
    },
    h3: {
      fontWeight: 600,
      fontSize: "2rem",
      "@media (max-width:600px)": { fontSize: "1.6rem" },
    },
    h4: {
      fontWeight: 600,
      fontSize: "1.5rem",
      "@media (max-width:600px)": { fontSize: "1.3rem" },
    },
    h5: {
      fontWeight: 500,
      fontSize: "1.25rem",
    },
    h6: {
      fontWeight: 500,
      fontSize: "1.1rem",
    },
    body1: {
      lineHeight: 1.6,
    },
    body2: {
      lineHeight: 1.6,
      color: mode === 'light' ? "#666666" : "#94A3B8",
    },
  },
});