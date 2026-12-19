import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useAccount }from "../context/AccountContext";
import { getErrorMessage } from "./helpers";

export function useCustomerAccount() {

  const { userId } = useAuth();

  const [customer, setCustomer] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const {
  selectedAccountId,
  setSelectedAccountId
} = useAccount();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    let active = true;

    async function load() {

      if (!userId) {
        setLoading(false);
        setError(
          "No user id found. Please log in again."
        );
        return;
      }

      try {

        setLoading(true);
        setError("");

        const customerResponse =
          await api.get(
            `/customers/user/${userId}`
          );

        const customerData =
          customerResponse.data;

        if (!active) {
          return;
        }

        setCustomer(customerData);

        if (customerData?.id) {

          const accountsResponse =
            await api.get(
              `/accounts/bycustomer/${customerData.id}`
            );

          if (!active) {
            return;
          }

          const accountList =
            Array.isArray(
              accountsResponse.data
            )
              ? accountsResponse.data
              : [];

          setAccounts(accountList);

          if (
            accountList.length > 0 &&
            !selectedAccountId
          ) {
            setSelectedAccountId(
              accountList[0].id
            );
          }

        } else {

          setAccounts([]);

        }

      } catch (requestError) {

        if (!active) {
          return;
        }

        setCustomer(null);
        setAccounts([]);

        setError(
          getErrorMessage(requestError)
        );

      } finally {

        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };

  }, [userId]);

  const selectedAccount =
    accounts.find(
      (account) =>
        String(account.id) ===
        String(selectedAccountId)
    ) || null;

  return {
    customer,
    accounts,
    selectedAccount,
    selectedAccountId,
    setSelectedAccountId,
    loading,
    error
  };
}