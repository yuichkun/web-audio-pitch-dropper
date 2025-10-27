class PitchDropperProcessor extends AudioWorkletProcessor {
  process(
    _inputs: Float32Array[][],
    outputs: Float32Array[][],
    _parameters: Record<string, Float32Array>,
  ) {
    const output = outputs[0]
    if (!output) {
      return true
    }
    output.forEach((channel) => {
      for (let i = 0; i < channel.length; i++) {
        channel[i] = Math.random() * 2 - 1
        channel[i] *= 0.01 // Reduce volume
      }
    })
    return true
  }
}

registerProcessor('pitch-dropper-processor', PitchDropperProcessor)
