import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, TouchableOpacity, Platform } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import Voice from 'react-native-voice';
import { processVoiceCommand } from './ai_service';
import { useAuth } from '../context/AuthContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export const VoiceSearchBar: React.FC<{ onResult?: (res: any) => void }> = ({ onResult }) => {
  const { appUser } = useAuth();
  const router = useRouter();
  const [listening, setListening] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [transcript, setTranscript] = useState<string>('');
  const [aiResponse, setAiResponse] = useState<string>('');

  // Browser Recognition State
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (Platform.OS === 'web') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recog = new SpeechRecognition();
        recog.continuous = true; // Changed to true for better live feedback
        recog.interimResults = true;
        recog.lang = 'en-IN';

        recog.onresult = (event: any) => {
          let interimTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const text = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              setTranscript(text);
            } else {
              interimTranscript += text;
              setTranscript(interimTranscript); // Show what's being heard
            }
          }
        };

        recog.onerror = (event: any) => {
          console.error("Web Speech Error:", event.error);
          if (event.error === 'no-speech') {
            setAiResponse("I didn't hear anything. Please try again.");
          }
          setListening(false);
        };

        recog.onend = () => {
          setListening(false);
        };

        setRecognition(recog);
      }
    } else {
      Voice.onSpeechResults = (e: any) => {
        const text = e.value?.[0] || '';
        setTranscript(text);
      };
      Voice.onSpeechEnd = () => setListening(false);
      Voice.onSpeechError = (e: any) => {
        console.error("Voice Error:", e);
        setListening(false);
      };
    }

    return () => {
      if (Platform.OS !== 'web') {
        Voice.destroy().then(Voice.removeAllListeners);
      }
    };
  }, []);

  const start = async () => {
    try {
      setTranscript('');
      setAiResponse('');
      setListening(true);
      if (Platform.OS === 'web') {
        if (recognition) {
          recognition.start();
        } else {
          alert("Speech Recognition is not supported in this browser.");
          setListening(false);
        }
      } else {
        await Voice.start('en-IN');
      }
    } catch (e) {
      console.error(e);
      setListening(false);
    }
  };

  const stop = async () => {
    try {
      if (Platform.OS === 'web') {
        recognition?.stop();
      } else {
        await Voice.stop();
      }
      setListening(false);
    } catch (e) {
      console.error(e);
    }
  };

  // Automatically process when listening stops and we have a transcript
  useEffect(() => {
    if (!listening && transcript && !aiResponse && !processing) {
      handleAIProcessing(transcript);
    }
  }, [listening, transcript]);

  const handleAIProcessing = async (text: string) => {
    setProcessing(true);
    try {
      const result = await processVoiceCommand(text, appUser?.uid || 'anonymous');
      setAiResponse(result.message);

      if (result.action === 'search') {
        setTimeout(() => {
          router.push({
            pathname: '/work',
            params: { q: text }
          });
        }, 1500);
      }

      onResult?.(result);
    } catch (error) {
      console.error("AI Processing Error:", error);
      setAiResponse("I'm sorry, I couldn't process that command.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Surface style={styles.container} elevation={2}>
      <View style={styles.row}>
        <TouchableOpacity
          style={StyleSheet.flatten([styles.micButton, listening && styles.micButtonActive])}
          onPress={listening ? stop : start}
        >
          <MaterialCommunityIcons
            name={listening ? "stop" : "microphone"}
            size={30}
            color="#fff"
          />
        </TouchableOpacity>

        <View style={styles.textContainer}>
          {listening ? (
            <View>
              <Text style={styles.statusText}>Listening...</Text>
              <Text style={styles.liveTranscript}>{transcript || "Say something..."}</Text>
            </View>
          ) : processing ? (
            <View style={styles.processingRow}>
              <ActivityIndicator size="small" color="#8E7DA8" />
              <Text style={styles.statusText}> AI is thinking...</Text>
            </View>
          ) : (
            <Text style={styles.placeholderText}>
              {transcript || "Try saying 'Find me a plumber'"}
            </Text>
          )}
        </View>
      </View>

      {aiResponse ? (
        <View style={styles.responseContainer}>
          <View style={styles.robotIcon}>
            <MaterialCommunityIcons name="robot" size={20} color="#fff" />
          </View>
          <Text style={styles.responseText}>{aiResponse}</Text>
        </View>
      ) : null}
    </Surface>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    padding: 15,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#F0E6FF',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  micButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#8E7DA8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  micButtonActive: {
    backgroundColor: '#FF6B6B',
  },
  textContainer: {
    flex: 1,
  },
  statusText: {
    fontSize: 14,
    color: '#8E7DA8',
    fontWeight: 'bold',
  },
  liveTranscript: {
    fontSize: 16,
    color: '#333',
    marginTop: 2,
  },
  placeholderText: {
    fontSize: 15,
    color: '#999',
    fontStyle: 'italic',
  },
  processingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  responseContainer: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  robotIcon: {
    backgroundColor: '#8E7DA8',
    padding: 4,
    borderRadius: 6,
  },
  responseText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
    fontWeight: '500',
  },
});
