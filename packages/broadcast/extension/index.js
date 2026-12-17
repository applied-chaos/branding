const fs = require("node:fs");
const path = require("node:path");

const readEvent = () => JSON.parse(fs.readFileSync(path.join(__dirname, "../event.json"), "utf8"));

module.exports = (nodecg) => {
  const event = nodecg.Replicant("event", { defaultValue: readEvent() });
  nodecg.Replicant("lowerThird", {
    defaultValue: { ids: ["host"], title: "", subtitle: "", side: "left", shown: false },
  });
  nodecg.Replicant("layout", {
    defaultValue: {
      title: { variant: "a", countdown: true },
      schedule: { variant: "a", clock: true, seconds: false, waves: true },
      holding: { variant: "a", clock: true, seconds: false, next: true },
      "lower-third": { variant: "a" },
      credits: { variant: "a", waves: true, speed: 60 },
    },
  });
  const rehearsal = nodecg.Replicant("rehearsal", { defaultValue: "" });
  if (process.env.AE_BC_NOW !== undefined) {
    rehearsal.value = process.env.AE_BC_NOW;
  }

  nodecg.listenFor("resetEvent", (_, ack) => {
    try {
      event.value = readEvent();
      if (ack && !ack.handled) ack(null);
    } catch (e) {
      if (ack && !ack.handled) ack(e);
    }
  });
};
