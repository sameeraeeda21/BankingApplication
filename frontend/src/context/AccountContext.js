import { createContext, useContext, useState } from "react";

const AccountContext = createContext();

export function AccountProvider({ children }) {

  const [selectedAccountId, setSelectedAccountId] =
    useState("");

  return (
    <AccountContext.Provider
      value={{
        selectedAccountId,
        setSelectedAccountId
      }}
    >
      {children}
    </AccountContext.Provider>
  );
}

export function useAccount() {
  return useContext(AccountContext);
}