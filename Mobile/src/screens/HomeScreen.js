
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const secciones = [
  { nombre: 'Inicio', icono: '⌂' },
  { nombre: 'Recuerdos', icono: '▧' },
  { nombre: 'Cartas', icono: '♡' },
  { nombre: 'Preguntas', icono: '?' },
  { nombre: 'Planes', icono: '▦' },
  { nombre: 'Perfil', icono: '◉' },
];

export default function HomeScreen({ perfil }) {
  const [seccion, setSeccion] = useState('Inicio');

  const accesos = [
    { nombre: 'Recuerdos', icono: '◷', detalle: 'Todo lo que hemos vivido' },
    { nombre: 'Cartas', icono: '♡', detalle: 'Palabras para guardar' },
    { nombre: 'Preguntas', icono: '✳', detalle: 'Sigamos descubriéndonos' },
    { nombre: 'Planes', icono: '▦', detalle: 'Lo que nos espera' },
  ];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#642C3A', '#873D50', '#F0B8B9']}
        locations={[0, 0.65, 1]}
        style={styles.background}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.header}>
          <Text style={styles.logo}>UsTwo ♡</Text>
          <View style={styles.profileCircle}>
            <Text style={styles.profileLetter}>
              {perfil?.inicial || '♥'}
            </Text>
          </View>
        </View>

        <Text style={styles.eyebrow}>NUESTRO PEQUEÑO UNIVERSO ♡</Text>

        <Text style={styles.title}>
          Hola, {perfil?.nombre || 'amor'}.
        </Text>

        <Text style={styles.subtitle}>
          qué bonito tenerte aquí. ♡
        </Text>

        <LinearGradient
          colors={['#E7A6B0', '#A85D73', '#642C3A']}
          style={styles.photoCard}
        >
          <View style={styles.photoDecoration}>
            <Text style={styles.photoHeart}>♡</Text>
            <Text style={styles.photoSmallHeart}>♥</Text>
          </View>

          <View style={styles.photoLabel}>
            <Text style={styles.photoLabelText}>
              NUESTRO LUGAR FAVORITO
            </Text>
            <Text style={styles.photoTitle}>
              Tú y yo, siempre.
            </Text>
            <Text style={styles.photoDescription}>
              Aquí guardaremos nuestras fotografías favoritas.
            </Text>
          </View>
        </LinearGradient>

        <LinearGradient
          colors={['#FFF4F0', '#F5D8D7']}
          style={styles.momentCard}
        >
          <Text style={styles.momentEyebrow}>✦ NUESTRO MOMENTO</Text>
          <Text style={styles.momentQuote}>
            De todas las historias,
            {'\n'}la nuestra es mi favorita. ♡
          </Text>
          <Text style={styles.momentSignature}>
            CON TODO MI AMOR
          </Text>
        </LinearGradient>

        <View style={styles.quickHeader}>
          <Text style={styles.quickTitle}>Un poquito de nosotros</Text>
          <Text style={styles.quickSubtitle}>NUESTROS ESPACIOS ♡</Text>
        </View>

        <View style={styles.accessGrid}>
          {accesos.map((item, index) => (
            <Pressable
              key={item.nombre}
              onPress={() => setSeccion(item.nombre)}
              style={({ pressed }) => [
                styles.accessCard,
                pressed && styles.cardPressed,
                index === 3 && styles.lastCard,
              ]}
            >
              <Text style={styles.accessIcon}>{item.icono}</Text>
              <Text style={styles.accessName}>{item.nombre}</Text>
              <Text style={styles.accessDetail}>{item.detalle}</Text>
              <Text style={styles.accessArrow}>↗</Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={() => setSeccion('Perfil')}
          style={styles.profileAccess}
        >
          <Text style={styles.profileAccessIcon}>◉</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.profileAccessTitle}>Nuestro perfil</Text>
            <Text style={styles.profileAccessDetail}>
              Los detalles de nuestro espacio
            </Text>
          </View>
          <Text style={styles.accessArrow}>↗</Text>
        </Pressable>

        {seccion !== 'Inicio' && (
          <View style={styles.comingSoon}>
            <Text style={styles.comingHeart}>♡</Text>
            <Text style={styles.comingTitle}>{seccion}</Text>
            <Text style={styles.comingText}>
              Este rinconcito de nuestra historia está tomando forma.
            </Text>
            <Pressable onPress={() => setSeccion('Inicio')}>
              <Text style={styles.backHome}>Volver a Inicio ↗</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      <View style={styles.bottomBar}>
        {secciones.map((item) => (
          <Pressable
            key={item.nombre}
            onPress={() => setSeccion(item.nombre)}
            style={styles.navItem}
          >
            <View
              style={[
                styles.navIconContainer,
                seccion === item.nombre && styles.navActive,
              ]}
            >
              <Text
                style={[
                  styles.navIcon,
                  seccion === item.nombre && styles.navIconActive,
                ]}
              >
                {item.icono}
              </Text>
            </View>
            <Text
              style={[
                styles.navLabel,
                seccion === item.nombre && styles.navLabelActive,
              ]}
            >
              {item.nombre}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FBE9E7',
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 330,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 25,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 35,
  },
  logo: {
    color: '#FFF5F1',
    fontFamily: 'Georgia',
    fontStyle: 'italic',
    fontSize: 33,
  },
  profileCircle: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#F5D1D0',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileLetter: {
    color: '#642C3A',
    fontFamily: 'Georgia',
    fontSize: 23,
  },
  eyebrow: {
    color: '#F4C4C9',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2.5,
  },
  title: {
    color: '#FFF9F5',
    fontFamily: 'Georgia',
    fontSize: 43,
    marginTop: 10,
  },
  subtitle: {
    color: '#F9D9D9',
    fontFamily: 'Georgia',
    fontStyle: 'italic',
    fontSize: 21,
    marginTop: 5,
    marginBottom: 25,
  },
  photoCard: {
    height: 245,
    borderRadius: 25,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#F9D5D7',
    justifyContent: 'space-between',
    padding: 22,
    shadowColor: '#642C3A',
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 8,
  },
  photoDecoration: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  photoHeart: {
    color: '#FFE8E8',
    fontSize: 115,
    opacity: 0.65,
  },
  photoSmallHeart: {
    color: '#FFE8E8',
    fontSize: 30,
    position: 'absolute',
    top: 20,
    left: 12,
  },
  photoLabel: {
    backgroundColor: 'rgba(76, 25, 43, 0.55)',
    padding: 15,
    borderRadius: 16,
  },
  photoLabelText: {
    color: '#F7C5CC',
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: '700',
  },
  photoTitle: {
    color: '#FFFFFF',
    fontFamily: 'Georgia',
    fontSize: 28,
    marginTop: 7,
  },
  photoDescription: {
    color: '#FFE9E8',
    fontSize: 11,
    marginTop: 5,
  },
  momentCard: {
    marginTop: 22,
    padding: 22,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    shadowColor: '#642C3A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  momentEyebrow: {
    color: '#A64E67',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
  },
  momentQuote: {
    color: '#642C3A',
    fontFamily: 'Georgia',
    fontSize: 24,
    lineHeight: 34,
    marginTop: 17,
  },
  momentSignature: {
    color: '#B36B7A',
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 17,
  },
  quickHeader: {
    marginTop: 32,
    marginBottom: 17,
  },
  quickTitle: {
    color: '#642C3A',
    fontFamily: 'Georgia',
    fontSize: 25,
  },
  quickSubtitle: {
    color: '#B36B7A',
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 6,
  },
  accessGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  accessCard: {
    width: '48%',
    minHeight: 135,
    flexGrow: 1,
    backgroundColor: '#FFF4F0',
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#F5D4D1',
    padding: 15,
    justifyContent: 'center',
    shadowColor: '#642C3A',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  lastCard: {
    backgroundColor: '#F3DEDB',
  },
  cardPressed: {
    transform: [{ scale: 0.96 }],
  },
  accessIcon: {
    color: '#A64E67',
    fontSize: 26,
  },
  accessName: {
    color: '#642C3A',
    fontFamily: 'Georgia',
    fontSize: 18,
    marginTop: 9,
  },
  accessDetail: {
    color: '#9A7778',
    fontSize: 10,
    marginTop: 5,
  },
  accessArrow: {
    color: '#A64E67',
    fontSize: 20,
    position: 'absolute',
    right: 14,
    top: 13,
  },
  profileAccess: {
    backgroundColor: '#EED4D3',
    borderRadius: 18,
    padding: 17,
    marginTop: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  profileAccessIcon: {
    color: '#642C3A',
    fontSize: 26,
  },
  profileAccessTitle: {
    color: '#642C3A',
    fontFamily: 'Georgia',
    fontSize: 17,
  },
  profileAccessDetail: {
    color: '#9A7778',
    fontSize: 10,
    marginTop: 4,
  },
  comingSoon: {
    backgroundColor: '#FFF4F0',
    borderRadius: 22,
    padding: 25,
    marginTop: 22,
    alignItems: 'center',
  },
  comingHeart: {
    color: '#B65E77',
    fontSize: 42,
  },
  comingTitle: {
    color: '#642C3A',
    fontFamily: 'Georgia',
    fontSize: 30,
    marginTop: 10,
  },
  comingText: {
    color: '#9A7778',
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 21,
  },
  backHome: {
    color: '#A64E67',
    fontWeight: '700',
    marginTop: 20,
  },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: '#FFF4F0',
    borderTopWidth: 1,
    borderColor: '#F0D2D1',
    paddingTop: 9,
    paddingBottom: 8,
    justifyContent: 'space-around',
  },
  navItem: {
    alignItems: 'center',
    flex: 1,
  },
  navIconContainer: {
    width: 38,
    height: 34,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navActive: {
    backgroundColor: '#642C3A',
  },
  navIcon: {
    color: '#8D5261',
    fontSize: 21,
  },
  navIconActive: {
    color: '#FFFFFF',
  },
  navLabel: {
    color: '#98747A',
    fontSize: 9,
    marginTop: 3,
  },
  navLabelActive: {
    color: '#642C3A',
    fontWeight: '700',
  },
});
