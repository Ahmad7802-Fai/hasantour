
import { useEffect, useState } from "react";
import { fetchApiClient } from "./api-client";

export function useLiveApi(path, intervalMs = 60_000) {
  const [data, setData] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let mounted = true;
    let requestInFlight = false;

    async function load({ showLoading = false } = {}) {
      if (requestInFlight) {
        return;
      }

      requestInFlight = true;

      try {
        if (showLoading) {
          setStatus("loading");
        }

        const result = await fetchApiClient(path);

        if (!mounted) {
          return;
        }

        setData(result);
        setStatus("success");
      } catch (error) {
        console.error(`Live API gagal: ${path}`, error);

        if (!mounted) {
          return;
        }

        if (showLoading) {
          setData([]);
          setStatus("error");
        }
      } finally {
        requestInFlight = false;
      }
    }

    function refreshWhenVisible() {
      if (document.visibilityState === "visible") {
        load();
      }
    }

    load({ showLoading: true });

    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener(
      "visibilitychange",
      refreshWhenVisible
    );

    const intervalId = window.setInterval(
      refreshWhenVisible,
      intervalMs
    );

    return () => {
      mounted = false;

      window.clearInterval(intervalId);
      window.removeEventListener(
        "focus",
        refreshWhenVisible
      );
      document.removeEventListener(
        "visibilitychange",
        refreshWhenVisible
      );
    };
  }, [path, intervalMs]);

  return {
    data,
    status,
  };
}
