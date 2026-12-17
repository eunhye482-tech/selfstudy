const voiceId = 'en_US-lessac-low';
const runtime = 'https://esm.sh/@mintplex-labs/piper-tts-web@1.0.5?deps=onnxruntime-web@1.18.0';
let synthesis = Promise.resolve();
let piper;

self.onmessage = ({data: {request, word}}) => {
  synthesis = synthesis.then(async () => {
    try {
      piper ??= await import(runtime);
      const wav = await piper.predict({text:word, voiceId});
      const bytes = await wav.arrayBuffer();
      self.postMessage({request, bytes}, [bytes]);
    } catch {
      self.postMessage({request, failed:true});
    }
  });
};
