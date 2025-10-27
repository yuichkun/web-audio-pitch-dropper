class PitchDropperProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      {
        name: 'speed',
        defaultValue: 1,
        minValue: -2,
        maxValue: 2,
        automationRate: 'a-rate',
      },
    ]
  }

  leftBuffer: Float32Array | undefined
  rightBuffer: Float32Array | undefined
  cursor: number = 0
  constructor() {
    super()
    this.port.onmessage = (e) => {
      const { leftBuffer, rightBuffer, speed } = e.data
      if (leftBuffer) {
        this.leftBuffer = new Float32Array(leftBuffer)
      }
      if (rightBuffer) {
        this.rightBuffer = new Float32Array(rightBuffer)
      }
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
    const speeds = _parameters?.speed
    if (
      leftOutput == undefined ||
      rightOutput == undefined ||
      this.leftBuffer == undefined ||
      this.rightBuffer == undefined ||
      speeds == undefined
    ) {
      return true
    }

    const isConstant = speeds.length === 1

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

      const speed = isConstant ? speeds[0] : speeds[i]
      if (speed == undefined) throw new Error(`speed is an unexpected value ${speed}`)
      this.cursor += speed

      this.checkCursorBoundary(speed)
    }

    return true
  }

  checkCursorBoundary(speed: number) {
    const lastSampleIndex = this.leftBuffer!.length - 1
    if (this.cursor >= lastSampleIndex) {
      if (speed >= 0) {
        this.cursor = 0
      } else {
        this.cursor = lastSampleIndex
      }
    }
    if (this.cursor <= 0) {
      if (speed >= 0) {
        this.cursor = 0
      } else {
        this.cursor = lastSampleIndex
      }
    }
  }
}

registerProcessor('pitch-dropper-processor', PitchDropperProcessor)
