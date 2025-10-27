class PitchDropperProcessor extends AudioWorkletProcessor {
  leftBuffer: Float32Array | undefined
  rightBuffer: Float32Array | undefined
  cursor: number = 0
  speed: number = 0.8
  constructor() {
    super()
    this.port.onmessage = (e) => {
      const { leftBuffer, rightBuffer } = e.data
      this.leftBuffer = new Float32Array(leftBuffer)
      this.rightBuffer = new Float32Array(rightBuffer)
    }
  }
  process(
    _inputs: Float32Array[][],
    outputs: Float32Array[][],
    _parameters: Record<string, Float32Array>,
  ) {
    const output = outputs[0]
    if (!output) {
      return true
    }
    const leftOutput = output[0]
    const rightOutput = output[0]
    if (!leftOutput || !rightOutput || !this.leftBuffer || !this.rightBuffer) {
      return true
    }

    for (let i = 0; i < leftOutput.length; i++) {
      const quantizedCursorIndex = Math.ceil(this.cursor)
      const leftSample = this.leftBuffer[quantizedCursorIndex]
      const rightSample = this.rightBuffer[quantizedCursorIndex]

      if (leftSample == undefined)
        throw new Error(
          `leftChannel: ${quantizedCursorIndex} exceeds the size of buffer (${this.leftBuffer.length})`,
        )
      if (rightSample == undefined)
        throw new Error(
          `rightChannel: ${quantizedCursorIndex} exceeds the size of buffer (${this.leftBuffer.length})`,
        )
      leftOutput[i] = leftSample
      rightOutput[i] = rightSample
      this.cursor += this.speed
      this.checkCursorBoundary()
    }

    return true
  }

  checkCursorBoundary() {
    const lastSampleIndex = this.leftBuffer!.length - 1
    if (this.cursor >= lastSampleIndex) {
      if (this.speed >= 0) {
        this.cursor = 0
      } else {
        this.cursor = lastSampleIndex
      }
    }
    if (this.cursor <= 0) {
      if (this.speed >= 0) {
        this.cursor = 0
      } else {
        this.cursor = lastSampleIndex
      }
    }
  }
}

registerProcessor('pitch-dropper-processor', PitchDropperProcessor)
