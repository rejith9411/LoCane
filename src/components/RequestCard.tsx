import React from 'react';
import { Card, Text, Button } from 'react-native-paper';
import { HelpRequest } from '../types/models';

export const RequestCard: React.FC<{
  item: HelpRequest;
  onPress?: () => void;
  onAccept?: () => void;
}> = ({ item, onPress, onAccept }) => (
  <Card style={{ marginBottom: 12 }} onPress={onPress}>
    <Card.Title title={item.title} subtitle={item.budgetINR ? `₹${item.budgetINR}` : undefined} />
    <Card.Content>
      <Text>{item.description}</Text>
      {item.scheduledAt && (
        <Text style={{ marginTop: 4 }}>
          {new Date(item.scheduledAt).toLocaleString('en-IN')}
        </Text>
      )}
    </Card.Content>
    <Card.Actions>
      {onAccept && <Button mode="contained" onPress={onAccept}>Accept</Button>}
    </Card.Actions>
  </Card>
);
