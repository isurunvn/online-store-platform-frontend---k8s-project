import React, { createContext, useCallback, useContext, useState, ReactNode } from 'react';
import { Alert, Snackbar } from '@mui/material';

type Severity = 'success' | 'error' | 'info';
type Notify = (message: string, severity?: Severity) => void;

const NotifyContext = createContext<Notify>(() => {});

export const useNotify = () => useContext(NotifyContext);

// One pop-up message area for the whole app.
export const NotifyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [note, setNote] = useState<{ message: string; severity: Severity } | null>(null);
  const [open, setOpen] = useState(false);

  const notify = useCallback<Notify>((message, severity = 'success') => {
    setNote({ message, severity });
    setOpen(true);
  }, []);

  return (
    <NotifyContext.Provider value={notify}>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={4000}
        onClose={(_e, reason) => reason !== 'clickaway' && setOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert variant="filled" severity={note?.severity ?? 'info'} onClose={() => setOpen(false)}>
          {note?.message}
        </Alert>
      </Snackbar>
    </NotifyContext.Provider>
  );
};
