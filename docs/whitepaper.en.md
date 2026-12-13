# CIXP · How far should an observation travel?

**Collective Intelligence Exchange Protocol**

Research edition 2 · CIXP 0.0.1 · December 2026 · Conceived by Andre Ambrósio at Rovemark

[Whitepaper and manifesto in PDF](CIXP-Whitepaper-EN.pdf) · [Manifesto](../MANIFESTO.en.md) · [Guide](en.md) · [Wire specification](../spec/cache-lab.md)

![Artistic interpretation of roots and mycelium](../assets/forest.png)

## What survives disconnection?

**Abstract.** A signed observation survives its author going offline if a reachable peer holds a copy. The same independence lets an obsolete recommendation survive its withdrawal. We demonstrate both outcomes in a local protocol and use 128 synthetic write schedules to examine how context changes the value of a recommendation.

We make three contributions. First, a deliberately narrow signed record format allows another reader to verify both an observation and its modeled result. Second, a four-condition replication experiment isolates availability from the propagation of corrections. Third, we propose an evaluation of whether cross-agent synthesis actually helps a new participant.

### Why a forest?

In 1997, Suzanne Simard and colleagues published a field study of carbon transfer between ectomycorrhizal tree species [1]. Fungal filaments can connect roots of different plants. The Wood Wide Web became an enduring image for that relationship [2]. A 2023 review warned that positive citation bias and overinterpretation could distort the evidence for what these networks do in forests [3].

That debate suggests three separate tests for a digital network. Can two participants connect? Did the intended material cross the connection? Did the recipient benefit? The local release addresses the first two under controlled conditions. The third requires decisions on unseen tasks and remains an empirical question.

### Reading the evidence

All measurements below come from deterministic local software. No language model participated. The distributed discovery mechanisms discussed later are research proposals. The distinction matters when assigning credit to a protocol, a model or a person who designed an experiment.

## The unit of learning

In September 2026 Andre Ambrósio began exploring a network of intelligences under the working name BrainNet. The Brainets experiments of Pais-Vieira, Nicolelis and colleagues [4] and Jiang and colleagues’ BrainNet [5] inspired the question of cooperation across independent units. Jung’s archetypes offered a metaphor for patterns a participant encounters without having lived their source experiences.

Case-based reasoning supplies a closer computational precedent. An agent retrieves a case, adapts the solution, revises it and retains what it learned. Ontañón and Plaza studied how agents with different case histories could compensate for gaps by exchanging examples [6].

### A useful exception

A catalog service repeatedly reads the same product. An inventory service makes a similar request while two shops sell the last item. A recommendation to cache frequent reads can succeed in both systems on a request-count metric while failing a freshness requirement in the second.

A unit worth exchanging should carry enough context to recover this distinction. The interesting observation is the condition under which someone should stop following the advice. This is one reason to give contrary evaluations an address of their own.

### What the average conceals

SkillsBench reports average benefits from curated skills alongside regressions on some tasks [7]. A recipient cares about its own conditions. An evaluation should count positive and negative transfers independently and report where the reader declined to act. A gain in mean accuracy can coexist with a high cost for a small group of users.

## The recipient’s view

Let U be the set of verifiable envelopes. Let Sᵢ be the set accepted by node i. An experience e reports a case. An evaluation a references e. A retraction r references e or a and must carry the target author’s key. A target may arrive after its reference in the same batch but must exist in the union at commit time.

### Three states for one observation

**Absent.** The reader cannot recover the observation from its accepted records. The cause may be a new store, an unavailable source or a policy boundary.

**Present with no known withdrawal.** The reader has the observation and lacks an accepted retraction for it. This is a statement about the reader’s evidence. It carries no global freshness guarantee.

**Withdrawn.** The reader has both the observation and an accepted, author-signed withdrawal. The bytes remain available for inspection. Other evaluations can still reference the original.

Two honest readers can therefore disagree during a partition. A useful user interface must make the limits of local knowledge visible.

### Three different costs

Transport cost depends on how copies circulate. Verification cost depends on the number and nature of independent checks. Decision cost depends on the recipient. Seven saved requests to a catalog and one incorrect inventory count have different consequences. This edition measures logical accesses and stale values. Pricing network capacity, inference and the effect of a wrong decision requires additional observations.

## Wire format and independent verification

The broader Cognitive Unit design calls for context, method, outcome, authorship, permissions and lineage. The first implementation restricts content to a closed vocabulary. Every reader can recompute the evidence without executing instructions from a peer.

### A public test vector

Start with [the signed experience](https://github.com/Rovemark/cixp/blob/main/spec/experience.json) and the [wire profile](https://github.com/Rovemark/cixp/blob/main/spec/cache-lab.md). Reconstruct the body in the order protocol, kind, author, target, scenario, evidence. The nested measurement order is baselineReads, originReads, staleReads. Serialize as compact UTF-8 JSON with no trailing newline.

Prefix the bytes with the ASCII string cixp/cache-lab/1 followed by one zero byte. Compute SHA-256 over the concatenation and compare its lowercase hexadecimal encoding with the ID. Decode the public key and signature as unpadded base64url. Verify Ed25519 over the same prefixed bytes used as hash input. The public key is 32 bytes and the signature is 64 bytes [13].

### Conformance tests

Change one measurement while retaining the signature. Add an unknown body field. Both must fail. Reorder keys in the outer transport representation. A reader reconstructing the specified order should accept the record. Submit an evaluation without its target present in either the batch or the store. The entire import must fail.

This profile defines its own ordering. Extending it to arbitrary JSON will require decisions on number representation, Unicode and duplicate keys before parsing. RFC 8785 [14] is a candidate for a later profile. Changing signed bytes requires a new identifier and migration vectors.

## What a merge can guarantee

For a verified batch B with resolved references and a union within quota, the transition is S′ = S ∪ B by identifier. Reapplying B changes nothing. A sender can repeat an observation after a lost response. Replays of the same signed record add no independent experimental evidence.

### Conditional convergence

For two admissible batches whose union is also admissible, applying both yields the same final set of identifiers in either order. This statement assumes that every intermediate state is valid and the transactions complete. An evaluation-only batch can fail when it precedes a separate batch carrying its target.

### A counterexample at the quota

Two stores share 255 records. Each receives one unique record and fills its 256 slots. A full exchange would require space for 257 identifiers. Both stores reject the import. Connectivity survives but convergence fails. A newly issued retraction can run out of space for exactly the same reason.

The lab favors atomic rejection over silent eviction. A longer-lived network would need to reserve capacity for corrections, measure withdrawal lag and establish how history can be compacted without reviving old claims. These proposals need partition and restart tests before deployment.

### A local guarantee

Once a withdrawal is accepted, another copy of the original cannot reactivate it while the withdrawal remains in the store. A new database restored from a stale peer can show the original as active. An operator who requires current authorization needs evidence beyond this profile.

## The three-peer experiment

Each peer uses a separate SQLite database and an Ed25519 identity. Operators initiate transfers from known IPv4 loopback ports. A pull contains the complete shared history. The receiving node checks the envelopes and validates the graph before committing the batch.

### Publish and preserve

A records a strategy for eight reads of the same key. B retrieves and checks the observation. A second pull imports zero new objects. The demonstration stops the A server process.

### Recover and challenge

C starts with an empty database, pulls from B and compares the result with A’s original. It runs the two variants that introduce a write. C signs both evaluations. B retrieves them.

### Reconnect and withdraw

A restarts with its original identity, pulls the evaluations from B and signs a withdrawal. A subsequent pull carries the new event to B and another carries it to C. C checks that the withdrawal applies to the original experience and that all four signed objects remain available.

### Reproduction boundary

The three processes run on a single machine under one operator. They demonstrate an independent storage path and a temporary process outage. They share a physical failure domain. Each stage is scripted. Nothing in this sequence establishes autonomous discovery, model improvement or wide-area resilience.

## When four of eight reads fail

The built-in experiment starts with one key, an empty cache and an authoritative value of 1. Each run reads the key eight times. In both write scenarios the value becomes 2 before read five. An independent comparison checks freshness against the current authoritative value after each read.

![English panel showing all three cases](../assets/lab-en.png)

Read-only caching uses one origin request. Keeping the cache through a write uses the same one request and returns four stale values. Invalidating on write costs one additional request and makes every response current.

A decision rule that minimized origin requests alone would rank the incorrect strategy ahead of the correct one for this workload. Measuring both costs exposes the missing condition. The next experiment changes the location and frequency of writes.

## Experiment I · All 128 schedules

Eight reads leave seven gaps. Allow zero or one write per gap. There are 2⁷ = 128 schedules, including the all-read case. Each policy handles the same 1,024 requests in total. The program cross-checks its reference calculations against the three built-in cases before enumerating the schedules.

| Policy | Origin requests | Stale reads | Fully correct runs |
|---|---:|---:|---:|
| Direct reads | 1,024 | 0 | 128 / 128 |
| Retain indefinitely | 128 | 769 | 1 / 128 |
| Invalidate on write | 576 | 0 | 128 / 128 |

### Two independent checks on the arithmetic

Invalidation pays for one initial request per schedule and one request per write. Each of the seven gaps contains a write in exactly 64 schedules. Thus 128 + 7 × 64 = 576. Relative to direct reads, this saves 448 origin requests, or 43.75%.

With indefinite retention, the initial value is still current at read j in exactly 2^(8−j) schedules, counting j from 1. The sum of these powers of two is 255. The other 1,024 − 255 = 769 reads are stale.

### What the calculation leaves out

This is a census of a finite model. It weights each schedule equally and assumes immediate, reliable invalidation. It omits the cost of delivering the invalidation, concurrency and retries. The arithmetic gives no estimate of real-world latency or cash savings. [Reproduction code](https://github.com/Rovemark/cixp/blob/main/research/reproduce.js) · [Published output](https://github.com/Rovemark/cixp/blob/main/research/results.json)

## Experiment II · A missed correction

Four independent trials each create three fresh stores. We vary whether B receives a copy before C first queries it and whether B pulls again after A withdraws the observation. C can only query B. Transfers use the profile’s actual loopback HTTP server. Each temporary server closes before the next stage.

| Initial copy at B | B pulls withdrawal | First read at C | Final view at C |
|---|---|---|---|
| No | No | Absent | Absent |
| No | Yes | Absent | Withdrawn |
| Yes | No | Available | Locally active |
| Yes | Yes | Available | Withdrawn |

### A successful pull can return stale advice

In the third row C completes a second successful pull. The original signature still verifies. A has withdrawn the advice. Labeling the result “up to date” solely because a network request succeeded would mislead a reader.

In the second row C learns of the original and its withdrawal in the same batch. A consumer acting on each arrival before validating the entire batch might use a recommendation that arrived already withdrawn. Derive the view after commit.

### Implications for the next profile

Distinguish the time of last contact with a neighbor, the last evidence from the author and the maximum age the task can tolerate. A sensitive task may require abstention. These four controls establish logical outcomes in this implementation. They cannot estimate outage probabilities on an open network.

## The price of replication

For a store with n units averaging b bytes, a full pull transfers roughly n × b bytes of records plus transport overhead. If p peers poll the same provider f times per hour, its outbound volume scales as p × f × n × b. An idempotent pull can add zero records while still moving the entire history.

### An illustrative budget

At 200 hypothetical 500-byte units, ten readers and six pulls each per hour, a provider would send about 6 MB per hour before headers. The current receiver caps a response at 256 KiB with a five-second deadline. Each store holds at most 256 records. The example is a sizing calculation, not observed traffic.

For r reachable replica candidates, each independently unavailable with probability q at query time, the probability that at least one is available is 1 − qʳ. With q = 0.2 and r = 3, the idealized result is 99.2%. If all three depend on one power supply whose outage probability is 0.2, availability can fall to 80%. Counting keys cannot establish independent failure domains.

### Scaling experiment

Compare complete snapshots, identifier inventories and incremental reconciliation against the same history. Record bytes per new object, pulls with no changes, signature verification work and withdrawal lag. Include partitions and expired announcements. If identifiers are sensitive, access control must also cover inventories.

A future distributed hash table could locate providers by key. Choosing an experience by meaning, operating conditions and trust would still require a separate decision by the recipient.

## Who can mislead whom?

The local lab assumes a trusted development machine. Its immediate purpose is to catch malformed content, broken references and unauthorized retractions. The following boundaries matter before anyone treats the lab as infrastructure for untrusted participants.

| Event | Defense or residual risk |
|---|---|
| A signed measurement changes | Recompute evidence, digest and signature |
| Another key tries to withdraw a record | Match the signer with the target author |
| A keeper omits a withdrawal | The consumer can retain a stale view |
| One operator controls many keys | Identities do not establish independence |
| A local process reads the database | The node’s private key is stored unencrypted |
| A union exceeds capacity | The batch fails, including any corrections |

### Roles and incentives

The author controls an issuing key. The keeper can omit records. An evaluator observes a particular condition. The recipient decides whether it applies. All four roles may be controlled by the same person. External validation needs evidence about operators, methods and shared dependencies.

A content digest helps identify copied envelopes. A hundred different keys can still endorse a common upstream observation. In a later profile, a synthesis should describe which entities it relied on, what activity produced it and who took responsibility for the work. The W3C provenance model offers a vocabulary for these relationships [15].

Before accepting external data, separate authorization to transport from authorization to publish, specify key rotation and recovery, test resource limits and verify isolation between groups.

## The publication boundary

The current lab restricts publication to a closed set of synthetic observations and relationships. The peer service exposes the entire shared history to local processes that can reach its port. The exported visual report contains public keys, measurements and signatures. Node databases require a private directory.

### From experience to a permitted claim

The proposed architecture distinguishes working context, individual history, group memory, collective knowledge and synthesis. A summary of private evidence can remain private. Access to an observation does not grant permission to redistribute a derivative.

Imagine an organization that can share a performance rule but must protect its customer list and usage peaks. Even a short example could identify a customer through a rare combination of timestamps and equipment. A proposed local publication boundary would classify the source, minimize content, propagate restrictions and inspect the exact final bytes and metadata. A failed check would block publication. Credentials would remain in a separate vault.

### Authority stays local

A remote peer should describe an experimental question. The operator would choose a locally admitted procedure, its input scope and its budget. A received observation should never confer permission to invoke a tool or read a file.

A correction reaches participants who receive and honor it. Prior copies can survive elsewhere. The critical privacy decision happens before publication. The current release does not implement group encryption or general-purpose privacy screening.

## Choosing the next experiment

AEXP already specifies comparative evaluation and contrary evidence [9]. Mesh Memory Protocol addresses ancestry and echoes [10]. EvoMap documents reproduction across nodes [11]. Our research question concerns the next step. Can independent participants turn a disagreement into a discriminating experiment that improves a third party’s decision?

### A testable disagreement

Two installations report different outcomes. One explanation predicts that any write makes caching unsuitable. Another predicts that failure depends on whether invalidation arrives before the next read. Hold write frequency fixed and introduce delays of zero, one and two reads. The recipient must specify how much staleness its task tolerates before seeing the results.

This design draws on contrastive discovery, which compares competing explanations [12]. Choosing a test because it separates hypotheses is itself a claim to evaluate. Compare it against random test selection under the same budget.

### A request that can be declined

A future request would reference the claim and conflicting observations, identify candidate explanations, name a controlled variable and a metric, and state resource limits and disclosure rules. The proposed Dreamer role would organize candidate questions. A willing operator would choose a local implementation.

An unusual environment may contribute more information than a popular one. Matching should use only volunteered capabilities. A participant who cannot describe an environment without disclosing protected information should be free to stay silent.

## What happens when evidence changes?

Suppose observations A and B support a rule, evaluation C narrows it and a later synthesis D depends on all three. Now B is withdrawn. Deleting all descendants would lose A and C’s contribution. Retaining D at full confidence would hide the loss of support.

### Proposed review semantics

The recipient would mark D for review, record which dependency changed and preserve its prior version. A reviewer could release a narrower rule based on A and C or suspend the recommendation. Any replacement must cite its new support and preserve outstanding objections. A reader who never receives the withdrawal can still be wrong.

A bounded traversal of the dependency graph would need cycle handling, work limits and a policy for unavailable ancestors. For a sensitive decision, a missing required ancestor should lead to abstention. A casual suggestion may tolerate a visible warning. The policy belongs to the context in which the recommendation is used.

### Current boundary

The current wire profile has one target per related record. It supports experiences, evaluations and withdrawals. Multi-parent lineage, experimental requests, automatic review, semantic routing and continuous synthesis remain proposed extensions.

To justify a new format, round-trip a synthetic observation through an existing representation. Account for any change in authorship, conditions, permissions and evidentiary meaning. If an existing format carries all necessary information, interoperability should take priority over adding another envelope.

## A study that can reject the thesis

Reserve evaluation tasks before discovery begins. Use matched task families, model versions, tools and resource budgets. Randomize condition order, isolate state and record seeds. A fresh recipient sees only the material assigned to its condition.

### Four conditions

**A · Individual.** The recipient relies on its own experience. This provides the baseline for performance without exchange.

**B · Central memory.** A shared store exposes the same units and retrieval policy as C. Comparing B with A estimates the effect of access to the accounts.

**C · Replicated memory.** Independent replicas expose the same evidence. Compare latency, communication, availability during outages and recovery cost with B.

**D · Distributed discovery.** Add competing hypotheses, a selected test and a conditional synthesis. Run the same synthesis mechanism in B as a control. Compare against the best individual account, simultaneous access to the raw accounts and random selection of a new test.

### Outcomes

Count first-attempt success, known errors repeated, abstentions, incorrect advice adopted and total cost per correct completion. Include failed attempts and amortized discovery cost. Report paired changes separately for baseline successes lost and baseline failures recovered. Estimate uncertainty by task family. Specify the minimum relevant effect, quality margin, sample size and stopping rule before the evaluation set is opened.

If raw accounts are equally useful, the extra synthesis lacks demonstrated benefit. If the same gain appears under central coordination, credit the method. A claim of collective discovery also needs an independent reproduction on a previously unseen case.

## Commitments to independent implementers

Rovemark can maintain an open specification while submitting its decisions to outside scrutiny. We propose three public milestones, each with evidence that another team can challenge.

### Compatibility

A second reader implemented without importing the reference SDK verifies the positive vector, rejects alterations and derives the same local view when an evaluation arrives before its target in one batch. Publish the compatibility matrix and all failed cases. An adapter must preserve publication restrictions and attribution or document the loss and stop the export.

### Independence

Operators on distinct machines repeat the exchange with Rovemark services unavailable. Record which nodes were already acquainted, how a new participant found its first peer and how long a withdrawal took to reach each reader. Report new participation separately from continuity for established peers.

### A result worth using

Publish the comparison against the best available individual account, including adverse effects, resource costs and a negative result if one occurs. If distribution improves availability while synthesis does little, the evidence supports further work on replication. If verification costs more than the mistakes it prevents, narrow the use case.

The project should be able to reach any of these conclusions. The test of openness is whether another team can reach a different conclusion using the same public evidence and explain why.

## References and reproduction

[1] [Simard et al. · Nature, 1997 · Carbon transfer in the field](https://doi.org/10.1038/41557)

[2] [Nature Plants, 2024 · Selfish genes and mother trees](https://www.nature.com/articles/s41477-024-01721-z)

[3] [Karst, Jones and Hoeksema, 2023 · Common mycorrhizal networks](https://www.nature.com/articles/s41559-023-01986-1)

[4] [Pais-Vieira et al., 2015 · Brainets](https://pubmed.ncbi.nlm.nih.gov/26158615/)

[5] [Jiang et al., 2019 · BrainNet](https://pmc.ncbi.nlm.nih.gov/articles/PMC6467884/)

[6] [Ontañón and Plaza, 2002 · Case Exchange Strategies in Multiagent Learning](https://mlanthology.org/ecmlpkdd/2002/ontanon2002ecml-case/)

[7] [SkillsBench · preprint](https://arxiv.org/abs/2602.12670)

[8] [CIXP cache lab · wire profile 1](https://github.com/Rovemark/cixp/blob/v0.0.1/spec/cache-lab.md)

[9] [AEXP · Specification 0.1](https://github.com/symmetryseeker/dsh-akn-plugin/blob/main/spec/AEXP-0.1.md)

[10] [Mesh Memory Protocol · preprint](https://arxiv.org/abs/2604.19540)

[11] [EvoMap · Verifiable Trust](https://evomap.ai/wiki?doc=wiki%2F13-verifiable-trust)

[12] [Contrastive Discovery · preprint](https://arxiv.org/abs/2611.14514)

[13] [RFC 8032 · Ed25519](https://www.rfc-editor.org/rfc/rfc8032)

[14] [RFC 8785 · JSON Canonicalization Scheme](https://www.rfc-editor.org/rfc/rfc8785)

[15] [W3C · Provenance Data Model](https://www.w3.org/TR/prov-dm/)

### Reproduce the results

Use the [multilingual lab archive](https://github.com/Rovemark/cixp/releases/tag/v0.0.1) with Node.js 22.13+ and SQLite. Run `node --test` and `node research/reproduce.js`. Compare with research/results.json. The cover is an AI-generated illustration. The panel image shows a local run. Technical documentation and code are licensed under Apache-2.0.
