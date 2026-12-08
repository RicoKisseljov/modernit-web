import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet
} from 'react-native';

const TILAT = [
  { id: '1', nimi: 'Kokoustila A', paikat: 10, aukiolo: '08:00–16:00' },
  { id: '2', nimi: 'Kokoustila B', paikat: 6, aukiolo: '09:00–17:00' },
  { id: '3', nimi: 'Juhlasali', paikat: 50, aukiolo: '08:00–22:00' },
  { id: '4', nimi: 'Koulutustila', paikat: 20, aukiolo: '08:00–18:00' },
  { id: '5', nimi: 'Neuvottelutila', paikat: 4, aukiolo: '09:00–16:00' }
];

export default function Index() {
  const [valittuTila, setValittuTila] = useState<(typeof TILAT)[number] | null>(null);

  return (
    <View style={styles.container}>
      <Text style={styles.otsikko}>Tilavaraus</Text>

      <FlatList
        data={TILAT}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const valittu = valittuTila?.id === item.id;

          return (
            <Pressable
              style={[styles.tila, valittu && styles.valittu]}
              onPress={() => setValittuTila(item)}
            >
              <Text style={styles.nimi}>{item.nimi}</Text>
              <Text>Paikkamäärä: {item.paikat}</Text>
              <Text>Aukioloaika: {item.aukiolo}</Text>

              {valittu && (
                <Text style={styles.valinta}>✓ Valittu tila</Text>
              )}
            </Pressable>
          );
        }}
      />

      <View style={styles.alareuna}>
        <Text style={styles.alareunaOtsikko}>Valittu tila</Text>
        <Text style={styles.alareunaTeksti}>
          {valittuTila
            ? `${valittuTila.nimi} (${valittuTila.paikat} paikkaa)`
            : 'Et ole vielä valinnut tilaa'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f4f8',
    paddingTop: 55,
    paddingHorizontal: 20
  },
  otsikko: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#24344d'
  },
  tila: {
    backgroundColor: 'white',
    padding: 18,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e0e4eb'
  },
  valittu: {
    borderColor: '#2878d0',
    backgroundColor: '#e3f1ff'
  },
  nimi: {
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#24344d'
  },
  valinta: {
    color: '#16723b',
    fontWeight: 'bold',
    marginTop: 8
  },
  alareuna: {
    backgroundColor: '#24344d',
    padding: 18,
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 15
  },
  alareunaOtsikko: {
    color: 'white',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 6
  },
  alareunaTeksti: {
    color: 'white',
    fontSize: 15
  }
});