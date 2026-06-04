from faster_whisper import WhisperModel


model = WhisperModel(
    "medium",
    device="cpu",
    compute_type="int8"
)


def transcribe_audio(audio_path: str):

    segments, info = model.transcribe(
        audio_path,
        language="en"
    )

    full_text = ""

    for segment in segments:
        full_text += segment.text + " "

    return {
        "text": full_text.strip(),
        "language": info.language
    }