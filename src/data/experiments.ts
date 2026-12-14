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

export const featuredSection = {
  label: "Featured work",
  title: "What counts as proof?",
  intro: "I’m studying three places where confidence can outrun evidence, from a single sentence to a decision someone might act on.",
};

export const directions = [
  {
    slug: "halguard",
    topic: "Hallucination detection",
    name: "HalGuard",
    description: "How can we flag the moment a model’s answer leaves the evidence behind?",
    detail: "I study how to isolate individual claims, compare them with their source, and show which parts of an otherwise fluent answer need another look.",
    alt: "Mint signal threads pass through a detector. One orange thread splits from the supported bundle.",
    caption: "Tracing an unsupported claim",
  },
  {
    slug: "agents",
    topic: "Agent verification",
    name: "Checking the action trail",
    description: "When an agent says a task is done, what proves it actually happened?",
    detail: "I study how to compare an agent’s plan, its tool calls, and the resulting state. A missing receipt can matter as much as a failed call.",
    alt: "A violet path connects three stacked stages. A dashed branch ends at a missing checkpoint.",
    caption: "Following a tool call to its receipt",
  },
  {
    slug: "advice",
    topic: "LLM safety",
    name: "High-stakes advice",
    description: "Can a model recognize when the available facts are too thin for a confident recommendation?",
    detail: "I’m interested in evaluations that reveal how models handle missing context, communicate uncertainty, and ask for clarification before offering advice.",
    alt: "Three orange paths cross a contour map and diverge as uncertainty increases.",
    caption: "Mapping uncertainty before a decision",
  },
];

export const trace = [
  {phrase:"The samples", source:"The field team collected water samples on Tuesday.", verdict:"Supported", position:24},
  {phrase:"arrived at the lab.", source:"The note says “sent to the lab.” It never confirms arrival.", verdict:"Unverified", position:54},
  {phrase:"They contained lead.", source:"The note ends at shipment. No test results were recorded.", verdict:"Unsupported", position:78}
];
