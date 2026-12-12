export const explainer = {
  label: "The problem",
  title: "Where does the evidence end?",
  intro: "A model can fill a gap with a plausible detail. An agent can report success before its work is done. Compare each claim with the record it came from.",
  sampleLabel: "Illustrative examples",
  steps: ["Read the claim", "Inspect the evidence"],
  examples: [
    {
      id: "answer",
      name: "LLM answer",
      sourceLabel: "Meeting note",
      source: "“The field team collected water samples on Tuesday. The samples were sent to the lab.”",
      claim: "The team collected water samples on Tuesday.",
      extra: "The lab found lead.",
      status: "Unsupported detail",
      explanation: "The note confirms the collection and shipment. It gives no lab results. The last sentence adds a finding the source never reported.",
    },
    {
      id: "action",
      name: "Agent action",
      sourceLabel: "Tool log",
      source: "“draft.save → success. message.send → timeout. Delivery receipt → none.”",
      claim: "I saved your draft.",
      extra: "Your message was delivered.",
      status: "Unverified action",
      explanation: "The save succeeded. The send timed out and produced no delivery receipt. The agent can confirm the draft, but it needs to check the delivery status.",
    },
  ],
};
