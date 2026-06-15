# sluice-subgraph

A [Graph Protocol](https://thegraph.com) subgraph that indexes Sluice streams on Robinhood Chain — accounts, active streams, net flow rates, and the full flow-event log.

```bash
npm install
npm run codegen
npm run build
```

Fill the contract `address` and `startBlock` in `subgraph.yaml` after the SluiceStream deploy.

Query example:

```graphql
{ streams(where: { active: true }, orderBy: ratePerSecond, orderDirection: desc) {
    sender { id } recipient { id } ratePerSecond createdAt } }
```

## License
MIT
