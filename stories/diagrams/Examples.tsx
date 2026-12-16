import { PipelineDiagram, SequenceDiagram, StateDiagram } from './Diagrams'

export function Payment() {
  return (
    <StateDiagram
      title="Payment paths"
      initial="idle"
      steps={[
        { event: 'pay', state: 'paying', exits: ['paid', 'fail', 'cancel'] },
        { event: 'challenge', state: 'confirming', exits: ['paid', 'fail', 'cancel'] },
        { event: 'redirect', state: 'redirecting', exits: ['after 3 s'] },
      ]}
    />
  )
}

export function Pipeline() {
  return (
    <PipelineDiagram
      title="GPU pipeline"
      stages={[
        {
          name: 'Scene',
          detail:
            'Store the signed blur radius in the alpha channel alongside linear RGB.',
        },
        {
          name: 'Downsample',
          detail: 'Build five smaller textures in one GPU dispatch.',
        },
        {
          name: 'Depth of field',
          detail: 'Sample blurred regions at half resolution and skip sharp pixels.',
        },
        {
          name: 'Finish',
          detail: 'Apply the film treatment and pack the frame as NV12 for the encoder.',
        },
      ]}
    />
  )
}

export function PreviewTab() {
  return (
    <SequenceDiagram
      title="One tab, two redirects"
      messages={[
        ['Preview tab', 'Hashed entry URL', 'Tab rule'],
        ['Tab rule', 'example.app.js', 'PR build'],
        ['PR build', 'Entry bundle', 'Preview tab'],
        ['Preview tab', 'Lazy chunk URL', 'Tab rule'],
        ['Tab rule', '42.example.app.js', 'PR build'],
        ['PR build', 'Chunk 42', 'Preview tab'],
      ]}
    />
  )
}
