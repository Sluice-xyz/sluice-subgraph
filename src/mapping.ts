import { BigInt } from "@graphprotocol/graph-ts";
import { FlowCreated, FlowDeleted } from "../generated/SluiceStream/SluiceStream";
import { Account, Stream, FlowEvent } from "../generated/schema";

function account(id: string): Account {
  let a = Account.load(id);
  if (a == null) {
    a = new Account(id);
    a.settled = BigInt.zero();
    a.netFlowRate = BigInt.zero();
    a.lastSettled = BigInt.zero();
  }
  return a as Account;
}

export function handleFlowCreated(ev: FlowCreated): void {
  let sender = account(ev.params.sender.toHex());
  let recipient = account(ev.params.recipient.toHex());
  sender.netFlowRate = sender.netFlowRate.minus(ev.params.ratePerSecond);
  recipient.netFlowRate = recipient.netFlowRate.plus(ev.params.ratePerSecond);
  sender.save(); recipient.save();

  let id = ev.params.sender.toHex() + "-" + ev.params.recipient.toHex();
  let s = new Stream(id);
  s.sender = sender.id;
  s.recipient = recipient.id;
  s.ratePerSecond = ev.params.ratePerSecond;
  s.active = true;
  s.createdAt = ev.block.timestamp;
  s.save();

  let fe = new FlowEvent(ev.transaction.hash.concatI32(ev.logIndex.toI32()));
  fe.stream = id; fe.kind = "created"; fe.ratePerSecond = ev.params.ratePerSecond;
  fe.blockNumber = ev.block.number; fe.timestamp = ev.block.timestamp; fe.txHash = ev.transaction.hash;
  fe.save();
}

export function handleFlowDeleted(ev: FlowDeleted): void {
  let id = ev.params.sender.toHex() + "-" + ev.params.recipient.toHex();
  let s = Stream.load(id);
  if (s != null) { s.active = false; s.closedAt = ev.block.timestamp; s.save(); }
}
