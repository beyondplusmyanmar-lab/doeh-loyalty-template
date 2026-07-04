import React, { useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import {
  DoehApiError,
  generateIdempotencyKey,
  InsufficientPointsError,
  MemberNotFoundError,
  ScopeDeniedError,
} from "@beyondplusmm/doehpos-sdk";
import { useEarnPoints, useMember, useRedeemPoints } from "@/hooks/useLoyalty";
import { brand } from "@/config/brand";
import { Body, Button, Card, Field, Muted, Pill, Screen, Title, colors } from "@/components/ui";

const MEMBER_ID = /^[A-Za-z0-9_]+$/;

// A loyalty ledger entry as served by GET /v1/loyalty/members/{id}.
interface LedgerEntry {
  id?: string;
  type?: "earn" | "redeem";
  points?: number;
  reason?: string;
  at?: string;
}

// The whole point of the negative path: redeeming over balance must read as
// "Insufficient points", never a generic "unknown error".
function errorText(e: Error): string {
  if (e instanceof InsufficientPointsError) {
    const balance = (e.body as { balance?: number } | undefined)?.balance;
    return `Insufficient points${typeof balance === "number" ? ` — balance is ${balance}` : ""}.`;
  }
  if (e instanceof MemberNotFoundError) {
    return "No such member yet — earn points to create the account.";
  }
  if (e instanceof ScopeDeniedError) {
    return "This key's scope does not include loyalty. Mint a key with the loyalty module enabled.";
  }
  if (e instanceof DoehApiError) return `${e.code}: ${e.message}`;
  return e.message;
}

export default function Loyalty() {
  const [memberId, setMemberId] = useState("LOYALTY_DEMO_001");
  const [amount, setAmount] = useState("500");
  const [reason, setReason] = useState("in-store purchase");
  const [lookup, setLookup] = useState(false);

  const earn = useEarnPoints();
  const redeem = useRedeemPoints();
  const member = useMember(lookup ? memberId : undefined);

  // One stable idempotency key per in-flight operation. It is reused across the
  // double-tap race window (the button disables on press, but two onPress events
  // can still fire before React re-renders) so the server dedupes them to a
  // single effect, then rotated on settle so a later, deliberate repeat is a new
  // operation. Without a caller key the SDK mints a fresh one per call, so a
  // fast double-tap would post two distinct keys and charge twice.
  const earnKey = useRef<string | null>(null);
  const redeemKey = useRef<string | null>(null);

  // "Earn by purchase amount": points = amount × ratio, computed CLIENT-SIDE
  // because the API takes points, not currency (spec §5). The ratio and symbol
  // come from brand.json so each merchant configures their own scheme.
  const amountNum = Number.parseFloat(amount);
  const points = Number.isFinite(amountNum)
    ? Math.floor(amountNum * brand.loyalty.pointsPerCurrencyUnit)
    : 0;
  const idOk = MEMBER_ID.test(memberId);
  const valid = idOk && points >= 1;

  const ledger = (member.data?.account.ledger as LedgerEntry[] | undefined) ?? [];

  const run = (m: typeof earn, keyRef: React.MutableRefObject<string | null>) => {
    if (!valid) return;
    earn.reset();
    redeem.reset();
    setLookup(true);
    // reuse the in-flight key (double-tap) or mint one; clear it once settled.
    const idempotencyKey = (keyRef.current ??= generateIdempotencyKey("ui"));
    m.mutate(
      { memberId, input: { points, reason: reason.trim() || undefined }, idempotencyKey },
      { onSettled: () => { keyRef.current = null; } },
    );
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }}>
      <Screen>
        <Card>
          <Title>Member</Title>
          <Field
            label="Member id (letters/digits/underscore)"
            value={memberId}
            onChangeText={setMemberId}
            autoCapitalize="none"
            placeholder="LOYALTY_DEMO_001"
          />
          {!idOk && memberId.length > 0 ? (
            <Muted>Invalid id — only A–Z, a–z, 0–9, and _ are allowed (no hyphens).</Muted>
          ) : null}
          <Button
            title="Look up balance"
            variant="ghost"
            disabled={!idOk}
            loading={member.isFetching}
            onPress={() => setLookup(true)}
          />
          {member.data ? (
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Muted>balance</Muted>
              <Body color={colors.good}>{member.data.account.balance} pts</Body>
            </View>
          ) : member.error ? (
            <Body color={colors.bad}>{errorText(member.error as Error)}</Body>
          ) : null}
        </Card>

        <Card>
          <Title>Earn / redeem</Title>
          <Field
            label={`Purchase amount (${brand.loyalty.currencySymbol})`}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="500"
          />
          <Muted>
            = {points} pts at {brand.loyalty.pointsPerCurrencyUnit} pt per{" "}
            {brand.loyalty.currencySymbol}.
          </Muted>
          <Field label="Reason (optional)" value={reason} onChangeText={setReason} placeholder="in-store purchase" />
          <Button title="Earn points" onPress={() => run(earn, earnKey)} loading={earn.isPending} disabled={!valid} />
          <Button
            title="Redeem points"
            variant="ghost"
            onPress={() => run(redeem, redeemKey)}
            loading={redeem.isPending}
            disabled={!valid}
          />
          <Muted>`earn` auto-provisions the account. Redeem over balance is rejected — no points move.</Muted>
        </Card>

        {earn.data || redeem.data ? (
          <Card>
            <Body color={colors.good}>
              {earn.data ? "Earned " : "Redeemed "}
              <Pill
                text={(earn.data ?? redeem.data)!.idempotent ? "idempotent replay" : "applied"}
                tone="good"
              />
            </Body>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Muted>new balance</Muted>
              <Body>{(earn.data ?? redeem.data)!.account.balance} pts</Body>
            </View>
          </Card>
        ) : null}

        {earn.error || redeem.error ? (
          <Card>
            <Body color={colors.bad}>{errorText((earn.error ?? redeem.error) as Error)}</Body>
          </Card>
        ) : null}

        {ledger.length > 0 ? (
          <Card>
            <Title>History</Title>
            {ledger.map((e, i) => (
              <View key={e.id ?? i} style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Muted>
                  {e.type ?? "—"}
                  {e.reason ? ` · ${e.reason}` : ""}
                </Muted>
                <Body color={e.type === "redeem" ? colors.warn : colors.good}>
                  {e.type === "redeem" ? "-" : "+"}
                  {e.points ?? 0}
                </Body>
              </View>
            ))}
          </Card>
        ) : null}
      </Screen>
    </ScrollView>
  );
}
