"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ActivityIcon,
  CheckIcon,
  KeyIcon,
} from "~/components/dashboard/icons";
import {
  CARD_CLS,
  ENTER_CLS,
  OUTLINE_BUTTON_CLS,
  PageLayout,
} from "~/components/dashboard/ui";
import { cn } from "~/lib/utils";
import { apiUrl } from "~/lib/api";
import { authClient } from "~/server/better-auth/client";

//const HARDCODED_API_KEY = "atp_live_9f4c2b8e1a7d3c60e5f2b4a8";
interface CreateKeyResponse {
  secret: string;
}
export function ApiKeyView() {
  const [created, setCreated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [apikey,setApikey]= useState<string | null>(null);
  const [pingReceivedAt, setPingReceivedAt] = useState<string | null>(null);
  const copyTimerRef = useRef<number | undefined>(undefined);
  const [hasActiveKey, setHasActiveKey] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {data : session, isPending}= authClient.useSession();
  const username= session?.user.name;
  const sessionStatus= !isPending && !!username;

  //const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

  useEffect(() => {
  async function getApiKey() {
    try {
      const response = await fetch(apiUrl("/api/keys"), {
        credentials: "include",
      });
      if (response.status === 200) {
        setHasActiveKey(true);
      } else if (response.status === 204) {
        setHasActiveKey(false);
      } else {
        setErrorMessage(`Could not load API key status (${response.status}).`);
      }
    } catch {
      setErrorMessage("Could not reach the server.");
    }
  }

  void getApiKey();
  }, []);

  useEffect(() => {
  return () => window.clearTimeout(copyTimerRef.current);
  }, []);

  async function createApiKey() {
    if (!username) return;
    setErrorMessage(null);
    setCopied(false);
    setPingReceivedAt(null);

    try{
        const response = await fetch(apiUrl("/api/keys"),{
        method : 'POST',
        credentials : 'include',
        headers : {"Content-Type" : "application/json"},
        body : JSON.stringify({name: username}),
      });
      
      if(!response.ok){
        throw new Error(`Api key is not created, status:${response.status}`);
      }

      const result = (await response.json()) as CreateKeyResponse;
      setApikey(result.secret);
      setCreated(true);
      setHasActiveKey(true);
    }
    catch(error){
      if(error instanceof Error){ 
      setErrorMessage(error.message);
      }
      else{
        setErrorMessage("Something went wrong. Please try again.");
      }
    }
  }
  //revoke feature
  async function revokeApiKey() {
  setErrorMessage(null);
  try {
    const response = await fetch(apiUrl("/api/keys"), {
      method: "DELETE",
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(`Failed to revoke API key (status ${response.status}).`);
    }

    setApikey(null);
    setCreated(false);
    setHasActiveKey(false);
    setCopied(false);
    setPingReceivedAt(null);
    } catch (error) {
    setErrorMessage(
      error instanceof Error ? error.message : "Something went wrong.",
    );
  }
}
  async function copyKey() {
    if(!apikey) return
    try {
      await navigator.clipboard.writeText(apikey);
      setCopied(true);
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  async function simulatePing() {
  if (!apikey) return;

  setErrorMessage(null);

  try {
    const response = await fetch(apiUrl("/v1/ping"), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apikey}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Ping failed (status ${response.status}).`);
    }

    setPingReceivedAt(
      new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    );
    } catch (error) {
    setErrorMessage(
      error instanceof Error ? error.message : "Ping failed.",
    );
  }
}

  return (
    <PageLayout
      title="API Keys"
      subtitle="Create an API key for your trading bot and verify connectivity."
      action={
        !hasActiveKey && !created ? (
        <button
          type="button"
          className="cursor-pointer rounded-lg bg-[var(--ad-accent)] px-3.5 py-2 text-[12.5px] font-medium text-white transition-transform duration-150 ease-[var(--ad-ease-out)] hover:opacity-90 active:scale-[0.96]"
          onClick={createApiKey}
          disabled={!sessionStatus}
        >
          Create API key
        </button>
        ) : null
      }
    >
      <div className="flex flex-col gap-3.5">
        <section
          className={cn(CARD_CLS, ENTER_CLS)}
          style={{ "--i": 2 } as CSSProperties}
        >
          <header className="flex flex-wrap items-center justify-between gap-2.5">
            <h2 className="m-0 text-[14px] font-semibold">Your API key</h2>
          </header>
          {created ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ad-border)] pt-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <KeyIcon size={16} className="flex-none text-[var(--ad-text-2)]" />
                <code className="truncate rounded-[6px] border border-[var(--ad-border)] bg-[var(--ad-surface)] px-2 py-1 font-mono text-[12.5px]">
                  {apikey}
                </code>
              </div>
              <button
                type="button"
                className={OUTLINE_BUTTON_CLS}
                onClick={() => void copyKey()}
              >
                {copied ? "Copied" : "Copy key"}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ad-border)] pt-3">
              <p className="m-0 text-[13px] text-[var(--ad-text-2)]">
                {hasActiveKey
                 ? "An API key already exists. Revoke it if you have lost your secret."
                  : "No API key created yet. Create a key to authenticate your bot."}
              </p>
              {!hasActiveKey && (
              <button
              type="button"
              className={OUTLINE_BUTTON_CLS}
              onClick={createApiKey}
              disabled={!sessionStatus}
              >
              Create API key
              </button>
              )}
              {hasActiveKey && (
              <button
              type="button"
              className={OUTLINE_BUTTON_CLS}
              onClick={revokeApiKey}
              >
              Revoke API key
              </button>
              )}
              {errorMessage && (
              <p className="m-0 text-[13px] text-red-500">
              {errorMessage}
              </p>
              )}
            </div>
          )}
        </section>

        {created && (
          <section
            className={cn(CARD_CLS, ENTER_CLS)}
            style={{ "--i": 2.5 } as CSSProperties}
          >
            <header className="flex flex-wrap items-center justify-between gap-2.5">
              <h2 className="m-0 text-[14px] font-semibold">Ping status</h2>
              {pingReceivedAt ? (
                <span className="inline-flex items-center gap-[5px] rounded-full bg-[color-mix(in_srgb,var(--ad-good)_12%,transparent)] px-[9px] py-[3px] text-[11.5px] font-medium text-[var(--ad-good)]">
                  <CheckIcon size={13} strokeWidth={2} />
                  Ping received
                </span>
              ) : (
                <span className="inline-flex items-center gap-[5px] rounded-full bg-[color-mix(in_srgb,var(--ad-warn)_14%,transparent)] px-[9px] py-[3px] text-[11.5px] font-medium text-[var(--ad-warn)]">
                  <ActivityIcon size={13} strokeWidth={2} />
                  Waiting for ping…
                </span>
              )}
            </header>

            <div
              className="flex flex-col gap-3 border-t border-[var(--ad-border)] pt-3"
              role="status"
              aria-live="polite"
            >
              <p className="m-0 text-[13px] text-[var(--ad-text-2)]">
                {pingReceivedAt
                  ? `Received ping at ${pingReceivedAt}. Your API key is active.`
                  : "Waiting for your client to send a ping with this API key."}
              </p>
              {errorMessage && (
                <p className="m-0 text-[13px] text-red-500">
                {errorMessage}
              </p>
              )}
              <code className="overflow-x-auto rounded-lg border border-[var(--ad-border)] bg-[var(--ad-surface)] px-3 py-2 font-mono text-[12px] text-[var(--ad-text)]">
                {`curl -H "Authorization: Bearer ${apikey}" https://api.atp.markets/v1/ping`}
              </code>

              <div className="flex flex-wrap items-center justify-end gap-2">
                {pingReceivedAt ? (
                  <button
                    type="button"
                    className={OUTLINE_BUTTON_CLS}
                    onClick={() => setPingReceivedAt(null)}
                  >
                    Listen again
                  </button>
                ) : (
                  <button
                    type="button"
                    className={OUTLINE_BUTTON_CLS}
                    onClick={simulatePing}
                  >
                    Simulate ping
                  </button>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </PageLayout>
  );
}
