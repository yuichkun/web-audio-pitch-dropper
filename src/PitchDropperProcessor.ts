class PitchDropperProcessor extends AudioWorkletProcessor {
  process(
    inputs: Float32Array[][],
    outputs: Float32Array[][],
    _parameters: Record<string, Float32Array>,
  ) {
    const input = inputs[0]
    const output = outputs[0]
    if (!output || !input) {
      return true
    }
    const leftOutput = output[0]
    const rightOutput = output[0]
    const leftInput = input[0]
    const rightInput = input[1] || input[0]
    if (!leftOutput || !rightInput || !leftInput || !rightOutput) {
      return true
    }

    leftInput.forEach((sample, index) => {
      leftOutput[index] = sample
    })
    rightInput.forEach((sample, index) => {
      rightOutput[index] = sample
    })

    return true
  }
}

registerProcessor('pitch-dropper-processor', PitchDropperProcessor)
