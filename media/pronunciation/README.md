# 영어 발음 음원

고1~고3 대본의 단어, 받아쓰기 빈칸, 문장 듣기에는 Piper의 미국 영어 음성 `en_US-ljspeech-medium`으로 미리 합성한 MP3를 사용합니다. 재생 시 단말의 기본 읽기 음성이나 외부 음성 서비스에 연결할 필요가 없습니다.

- `us-english/words/`에는 세 학년에서 사용하는 영어 단어를 중복 없이 저장합니다. 파일명은 소문자이며 아포스트로피는 밑줄로 표시합니다.
- `us-english/sentences/`에는 회차별 문장 음원을 저장합니다. 각 회차 폴더에서 파일명은 문항 번호와 문항 안의 문장 순서(1부터)를 사용합니다. 16~17번 공통 지문의 문항 번호는 16입니다.
- 대본을 수정하면 해당 음원도 갱신한 후 `node scripts/check-listening.mjs`로 발음 파일과 대본의 대응을 확인합니다.

[Piper 음성 모델 설명](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD) · [공개 도메인 LJ Speech 데이터셋](https://keithito.com/LJ-Speech-Dataset/)
