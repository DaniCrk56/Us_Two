
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  StatusBar,
  StyleSheet,
  SafeAreaView,
  Animated,
  Easing,
} from 'react-native';
import HomeScreen from './src/screens/HomeScreen';

const API_URL = 'https://us-two-api.onrender.com';

const perfiles = [
  { id: 'dani', nombre: 'Dani', inicial: 'D'},
  { id: 'eve', nombre: 'Eve', inicial: 'E'},
];

export default function App() {
  const [perfil, setPerfil] = useState(null);
  const [pin, setPin] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [accessToken, setAccessToken] = useState(null);
  const [seccion, setSeccion] = useState('Inicio');

  const opacity = useRef(new Animated.Value(1)).current;
  const position = useRef(new Animated.Value(0)).current;

  const cambiarPantalla = (nuevaPantalla, nuevaPersona = null) => {
    Animated.timing(opacity, {
      toValue: 0,
      duration: 130,
      easing: Easing.ease,
      useNativeDriver: true,
    }).start(() => {
      setAccessToken(null);
      setPerfil(nuevaPersona);
      setPin('');
      setMensaje('');
      position.setValue(14);

      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(position, {
          toValue: 0,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const agregarNumero = (numero) => {
    if (pin.length < 4) {
      setPin(pin + numero);
      setMensaje('');
    }
  };

  const borrarNumero = () => {
    setPin(pin.slice(0, -1));
    setMensaje('');
  };

 const continuar = async () => {
    if (pin.length !== 4 || !perfil) return;

    setMensaje('Verificando tu acceso...');

    try {
        const respuesta = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre: perfil.nombre,
                pin: pin
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            setMensaje(
                typeof datos.detail === 'string'
                    ? datos.detail
                    : 'No pudimos validar tu acceso ♥'
            );
            return;
        }

        setAccessToken(datos.access_token);
        setMensaje(`¡Bienvenido a UsTwo, ${datos.usuario.nombre}! ♥`);

    } catch (error) {
        setMensaje('No pudimos conectar con el servidor. Inténtalo nuevamente.');
    }
};

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F3EC" />

      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.logo}>
            us<Text style={styles.logoHeart}> ♥ </Text>two
          </Text>
          <Text style={styles.headerLabel}>UN LUGAR PARA DOS</Text>
        </View>

        <Animated.View
          style={[
            styles.animatedContent,
            {
              opacity,
              transform: [{ translateY: position }],
            },
          ]}
        >
          {!perfil ? (
            <View style={styles.content}>
              <View style={styles.intro}>
                <Text style={styles.eyebrow}>
                  ✳ NUESTRO PEQUEÑO ESPACIO
                </Text>

                <Text style={styles.title}>
                  Qué bonito{'\n'}
                  es volver{'\n'}
                  <Text style={styles.italic}>a nosotros.</Text>
                </Text>

                <Text style={styles.description}>
                  Este lugar guarda nuestra historia.
                  ¿Quién quiere entrar hoy?
                </Text>
              </View>

              <View style={styles.profiles}>
                {perfiles.map((persona, index) => (
                  <Pressable
                    key={persona.id}
                    onPress={() => cambiarPantalla('pin', persona)}
                    style={({ pressed }) => [
                      styles.profileCard,
                      index === 1 && styles.secondCard,
                      pressed && styles.cardPressed,
                    ]}
                  >
                    <View style={styles.cardTop}>
                      <Text style={styles.cardNumber}>
                        0{index + 1}
                      </Text>
                      <Text style={styles.cardArrow}>↗</Text>
                    </View>

                    <View style={styles.avatar}>
                      <Text style={styles.avatarLetter}>
                        {persona.inicial}
                      </Text>
                      <View style={styles.avatarHeart}>
                        <Text style={styles.avatarHeartText}>♥</Text>
                      </View>
                    </View>

                    <Text style={styles.profileName}>
                      {persona.nombre}
                    </Text>

                    <Text style={styles.profileDetail}>
                      {persona.detalle}
                    </Text>

                    <View style={styles.cardLine} />
                    <Text style={styles.cardAction}>ENTRAR A MI ESPACIO</Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.bottomMessage}>
                <Text style={styles.bottomHeart}>♥</Text>
                <Text style={styles.bottomText}>
                  DOS PERSONAS, UNA HISTORIA.
                </Text>
              </View>
            </View>
          ) :!accessToken ?  (
            <View style={styles.pinContent}>
              <Pressable
  onPress={() => cambiarPantalla('profiles')}
  style={({ pressed }) => [
    styles.backButton,
    pressed && styles.backButtonPressed,
  ]}
>
  <View style={styles.backIcon}>
    <Text style={styles.backArrow}>‹</Text>
  </View>
  <Text style={styles.backText}>Cambiar perfil</Text>
</Pressable>

              <View style={styles.pinIntro}>
                <View style={styles.pinAvatar}>
                  <Text style={styles.pinAvatarLetter}>
                    {perfil.inicial}
                  </Text>
                  <Text style={styles.pinAvatarHeart}>♥</Text>
                </View>

                <Text style={styles.pinTitle}>
                  Hola, {perfil.nombre}.
                </Text>

                <Text style={styles.description}>
                  Introduce tu PIN para continuar.
                </Text>
                <Text style={styles.description}>
                  PISTA! Una Fecha Muy Especial :) ❤️
                </Text>
              </View>

              <View style={styles.pinDots}>
                {[0, 1, 2, 3].map((index) => (
                  <View
                    key={index}
                    style={[
                      styles.pinDot,
                      pin.length > index && styles.pinDotFilled,
                    ]}
                  />
                ))}
              </View>

              <View style={styles.keypad}>
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'delete'].map(
                  (numero, index) => (
                    <Pressable
                      key={index}
                      disabled={numero === ''}
                      onPress={() =>
                        numero === 'delete'
                          ? borrarNumero()
                          : agregarNumero(numero)
                      }
                      style={({ pressed }) => [
                        styles.key,
                        pressed && styles.keyPressed,
                      ]}
                    >
                      <Text style={styles.keyText}>
                        {numero === 'delete' ? '⌫' : numero}
                      </Text>
                    </Pressable>
                  )
                )}
              </View>

              <Pressable
                onPress={continuar}
                disabled={pin.length !== 4}
                style={({ pressed }) => [
                  styles.continueButton,
                  pin.length !== 4 && styles.buttonDisabled,
                  pressed && styles.continuePressed,
                ]}
              >
                <Text style={styles.continueText}>Entrar a UsTwo</Text>
                <Text style={styles.continueArrow}>↗</Text>
              </Pressable>

              {mensaje !== '' && (
                <Text style={styles.message}>{mensaje}</Text>
              )}
                        </View>
          ) : (
           <HomeScreen
            perfil={perfil}
            accessToken={accessToken}
            apiUrl={API_URL}
            onLogout={() => cambiarPantalla('profiles', null)}
            />
          )}
        </Animated.View>

        <View style={styles.decorativeCircle} pointerEvents="none" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8F3EC',
  },

  container: {
    flex: 1,
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    paddingHorizontal: 25,
    paddingTop: 25,
    paddingBottom: 20,
    overflow: 'hidden',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 22,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DDD2',
    zIndex: 2,
  },

  logo: {
    fontSize: 29,
    fontWeight: '700',
    color: '#642C3A',
    letterSpacing: -2,
  },

  logoHeart: {
    fontSize: 15,
    color: '#C47780',
  },

  headerLabel: {
    fontSize: 9,
    letterSpacing: 2,
    color: '#947D76',
    fontWeight: '700',
  },

  animatedContent: {
    flex: 1,
    zIndex: 1,
  },

  content: {
    flex: 1,
    justifyContent: 'center',
  },

  intro: {
    marginTop: 25,
    marginBottom: 32,
  },

  eyebrow: {
    color: '#A65D67',
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: '700',
    marginBottom: 18,
  },

  title: {
    fontSize: 53,
    lineHeight: 58,
    color: '#492631',
    fontFamily: 'Georgia',
    letterSpacing: -2,
  },

  italic: {
    color: '#A65D67',
    fontStyle: 'italic',
  },

  description: {
    fontSize: 14,
    lineHeight: 23,
    color: '#89766F',
    marginTop: 18,
    maxWidth: 330,
  },

  profiles: {
    flexDirection: 'row',
    gap: 14,
  },

  profileCard: {
    flex: 1,
    minHeight: 225,
    backgroundColor: '#F0E1DB',
    borderRadius: 17,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E8D3CC',
    shadowColor: '#642C3A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.10,
    shadowRadius: 13,
    elevation: 5,
  },

  secondCard: {
    backgroundColor: '#EAD9D6',
  },

  cardPressed: {
    transform: [{ scale: 0.95 }, { translateY: 3 }],
    shadowOpacity: 0.04,
    elevation: 2,
  },

  cardTop: {
    position: 'absolute',
    top: 13,
    left: 14,
    right: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  cardNumber: {
    color: '#B18D85',
    fontSize: 10,
    letterSpacing: 1,
  },

  cardArrow: {
    color: '#A65D67',
    fontSize: 19,
  },

  avatar: {
    width: 76,
    height: 76,
    borderRadius: 40,
    backgroundColor: '#D9B6B1',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 13,
    shadowColor: '#642C3A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 7,
    elevation: 3,
  },

  avatarLetter: {
    fontFamily: 'Georgia',
    fontSize: 38,
    color: '#642C3A',
  },

  avatarHeart: {
    position: 'absolute',
    right: -3,
    bottom: 0,
    width: 25,
    height: 25,
    borderRadius: 15,
    backgroundColor: '#642C3A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#F0E1DB',
  },

  avatarHeartText: {
    color: '#FFFFFF',
    fontSize: 11,
  },

  profileName: {
    color: '#492631',
    fontSize: 25,
    fontFamily: 'Georgia',
    fontWeight: '600',
  },

  profileDetail: {
    color: '#947D76',
    fontSize: 10,
    marginTop: 5,
  },

  cardLine: {
    height: 1,
    width: '70%',
    backgroundColor: '#DCC6BE',
    marginTop: 16,
    marginBottom: 10,
  },

  cardAction: {
    color: '#A65D67',
    fontSize: 8,
    letterSpacing: 1.2,
    fontWeight: '700',
  },

  bottomMessage: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    marginTop: 30,
  },

  bottomHeart: {
    color: '#B86C78',
    fontSize: 12,
  },

  bottomText: {
    fontSize: 9,
    color: '#A58E83',
    letterSpacing: 2,
    fontWeight: '700',
  },

  pinContent: {
    flex: 1,
    justifyContent: 'center',
  },

backButton: {
  alignSelf: 'flex-start',
  flexDirection: 'row',
  alignItems: 'center',
  gap: 9,
  backgroundColor: '#EFE0DA',
  paddingVertical: 9,
  paddingHorizontal: 13,
  paddingRight: 17,
  borderRadius: 30,
  borderWidth: 1,
  borderColor: '#E5D0C9',
  shadowColor: '#642C3A',
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.09,
  shadowRadius: 6,
  elevation: 3,
},

backButtonPressed: {
  transform: [{ scale: 0.95 }],
  backgroundColor: '#E4CFC9',
},

backIcon: {
  width: 25,
  height: 25,
  borderRadius: 15,
  backgroundColor: '#642C3A',
  alignItems: 'center',
  justifyContent: 'center',
},

backArrow: {
  color: '#FFFFFF',
  fontSize: 23,
  lineHeight: 25,
  marginTop: -2,
},

backText: {
  color: '#642C3A',
  fontSize: 12,
  fontWeight: '700',
  letterSpacing: 0.2,
},

  pinIntro: {
    alignItems: 'center',
    marginTop: 45,
  },

  pinAvatar: {
    width: 85,
    height: 85,
    borderRadius: 45,
    backgroundColor: '#E8D2CC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 23,
    shadowColor: '#642C3A',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
  },

  pinAvatarLetter: {
    fontFamily: 'Georgia',
    fontSize: 43,
    color: '#642C3A',
  },

  pinAvatarHeart: {
    position: 'absolute',
    bottom: -7,
    color: '#A65D67',
    fontSize: 17,
  },

  pinTitle: {
    color: '#492631',
    fontFamily: 'Georgia',
    fontSize: 39,
    marginTop: 0,
  },

  pinDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 32,
    marginBottom: 25,
  },

  pinDot: {
    width: 15,
    height: 15,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#C58B8E',
  },

  pinDotFilled: {
    backgroundColor: '#642C3A',
    borderColor: '#642C3A',
  },

  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignSelf: 'center',
    maxWidth: 285,
    gap: 9,
  },

  key: {
    width: 85,
    height: 55,
    borderRadius: 13,
    backgroundColor: '#F0E3DE',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E9D8D1',
    shadowColor: '#642C3A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 5,
    elevation: 2,
  },

  keyPressed: {
    backgroundColor: '#D9B6B1',
    transform: [{ scale: 0.92 }],
    elevation: 0,
  },

  keyText: {
    color: '#642C3A',
    fontSize: 23,
    fontWeight: '500',
  },

  continueButton: {
    height: 59,
    borderRadius: 12,
    backgroundColor: '#642C3A',
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 15,
    shadowColor: '#642C3A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.23,
    shadowRadius: 10,
    elevation: 5,
  },

  buttonDisabled: {
    opacity: 0.4,
    shadowOpacity: 0,
    elevation: 0,
  },

  continuePressed: {
    transform: [{ scale: 0.97 }],
    backgroundColor: '#7A3B4B',
  },

  continueText: {
    color: '#FFF9F3',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.3,
  },

  continueArrow: {
    color: '#E8BFC0',
    fontSize: 19,
  },

  message: {
    color: '#A65D67',
    textAlign: 'center',
    fontSize: 12,
    marginTop: 14,
  },

  decorativeCircle: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 110,
    backgroundColor: 'rgba(217, 182, 177, 0.10)',
    top: '35%',
    right: -145,
  },
});
